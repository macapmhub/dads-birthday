'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createShuffledQueue, nextInQueue, type ShuffleQueue } from '@/lib/shuffle'
import type { Cancion } from '@/lib/sanity/types'

export type ReproductorStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'blocked'
  | 'empty'
  | 'error'

export interface CurrentSong {
  id: string
  titulo: string
  artista?: string
}

interface ReproductorContextValue {
  status: ReproductorStatus
  currentSong: CurrentSong | null
  startFromWelcome(): void
  togglePause(): void
  skipNext(): void
}

const ReproductorContext = createContext<ReproductorContextValue | null>(null)

/** Max delay before moving on from a song that failed to load (Req 2.13). */
const RETRY_DELAY_MS = 500

export function useReproductor(): ReproductorContextValue {
  const ctx = useContext(ReproductorContext)
  if (!ctx) throw new Error('useReproductor debe usarse dentro de ReproductorProvider')
  return ctx
}

export function ReproductorProvider({
  songs,
  children,
}: {
  songs: Cancion[]
  children: ReactNode
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const songsRef = useRef<Cancion[]>(songs)
  const queueRef = useRef<ShuffleQueue | null>(null)
  const failedRef = useRef<Set<string>>(new Set())
  const currentIdRef = useRef<string | null>(null)
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stoppedRef = useRef(false) // true once every song has failed (Req 2.14)

  const [status, setStatus] = useState<ReproductorStatus>('idle')
  const [currentSong, setCurrentSong] = useState<CurrentSong | null>(null)

  useEffect(() => {
    songsRef.current = songs
  }, [songs])

  const tryPlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio || stoppedRef.current) return
    const result = audio.play()
    if (result === undefined) return
    result
      .then(() => {
        if (!stoppedRef.current) setStatus('playing')
      })
      .catch((err: unknown) => {
        const name = (err as { name?: string } | null)?.name
        // AbortError: play() interrupted by a newer load/pause; ignore.
        if (name === 'AbortError') return
        // NotAllowedError (autoplay policy) or anything else that stops play.
        if (name === 'NotAllowedError') setStatus('blocked')
        // Other errors (e.g. NotSupportedError) are reported by the <audio> error event.
      })
  }, [])

  /** Picks the next non-failed song id from the shuffle queue, or null. */
  const pickNextId = useCallback((): string | null => {
    const list = songsRef.current
    if (list.length === 0) return null
    const allIds = list.map((s) => s._id)
    let queue = queueRef.current ?? createShuffledQueue(allIds)
    // A queue cycle holds each id once; two cycles cover any run of failed ids.
    for (let i = 0; i < allIds.length * 2 + 1; i++) {
      const next = nextInQueue(queue, allIds)
      queue = next.queue
      if (!failedRef.current.has(next.id) && allIds.includes(next.id)) {
        queueRef.current = queue
        return next.id
      }
    }
    queueRef.current = queue
    return null
  }, [])

  const loadSong = useCallback(
    (id: string) => {
      const audio = audioRef.current
      const song = songsRef.current.find((s) => s._id === id)
      if (!audio || !song) return
      currentIdRef.current = id
      setCurrentSong({ id, titulo: song.titulo, artista: song.artista || undefined })
      setStatus('loading')
      audio.src = song.audioUrl
      audio.load()
      tryPlay()
    },
    [tryPlay],
  )

  const advance = useCallback(() => {
    if (stoppedRef.current) return
    const id = pickNextId()
    if (id === null) {
      stoppedRef.current = true
      setStatus('error')
      return
    }
    loadSong(id)
  }, [pickNextId, loadSong])

  // Autoplay attempt on load (Req 3.1); rejection leads to `blocked` (Req 3.2).
  useEffect(() => {
    if (songs.length === 0 || currentIdRef.current !== null) return
    advance()
  }, [songs.length, advance])

  useEffect(
    () => () => {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current)
    },
    [],
  )

  const handleError = useCallback(() => {
    const audio = audioRef.current
    // Ignore the error raised by clearing/not having a source.
    if (!audio || !currentIdRef.current || stoppedRef.current) return
    failedRef.current.add(currentIdRef.current)
    const allFailed = songsRef.current.every((s) => failedRef.current.has(s._id))
    if (allFailed) {
      stoppedRef.current = true
      audio.pause()
      setStatus('error')
      return
    }
    if (retryTimerRef.current) clearTimeout(retryTimerRef.current)
    retryTimerRef.current = setTimeout(advance, RETRY_DELAY_MS)
  }, [advance])

  const startFromWelcome = useCallback(() => {
    if (songsRef.current.length === 0 || stoppedRef.current) return
    if (currentIdRef.current === null) {
      advance()
      return
    }
    // Called inside the user gesture, so play() is allowed (Req 3.3).
    if (audioRef.current?.paused) {
      setStatus('loading')
      tryPlay()
    }
  }, [advance, tryPlay])

  const togglePause = useCallback(() => {
    const audio = audioRef.current
    if (!audio || songsRef.current.length === 0 || stoppedRef.current) return
    if (currentIdRef.current === null) {
      advance()
      return
    }
    if (audio.paused) {
      tryPlay() // resumes from the preserved position (Req 2.9)
    } else {
      audio.pause() // keeps currentTime (Req 2.8, 3.5)
      setStatus('paused')
    }
  }, [advance, tryPlay])

  const skipNext = useCallback(() => {
    if (songsRef.current.length === 0 || stoppedRef.current) return
    if (retryTimerRef.current) clearTimeout(retryTimerRef.current)
    advance()
  }, [advance])

  const effectiveStatus: ReproductorStatus = songs.length === 0 ? 'empty' : status

  const value = useMemo<ReproductorContextValue>(
    () => ({
      status: effectiveStatus,
      currentSong: songs.length === 0 ? null : currentSong,
      startFromWelcome,
      togglePause,
      skipNext,
    }),
    [effectiveStatus, songs.length, currentSong, startFromWelcome, togglePause, skipNext],
  )

  return (
    <ReproductorContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        onPlaying={() => {
          if (!stoppedRef.current) setStatus('playing')
        }}
        onEnded={advance}
        onError={handleError}
      />
    </ReproductorContext.Provider>
  )
}

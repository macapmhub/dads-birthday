'use client'

import { Music, Pause, Play, SkipForward } from 'lucide-react'
import { useReproductor } from './reproductor-provider'

/** Titulo de ejemplo que se muestra cuando todavia no hay canciones cargadas. */
export const TITULO_CANCION_PLACEHOLDER = 'Melodía de cumpleaños'

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC28D]'

const BUTTON =
  `inline-flex h-11 min-h-11 w-11 min-w-11 items-center justify-center rounded-full ` +
  `text-[#F7F2E8] transition-colors hover:bg-[#B08D57]/25 disabled:cursor-not-allowed ` +
  `disabled:opacity-50 ${FOCUS}`

export function ReproductorUI() {
  const { status, currentSong, togglePause, skipNext } = useReproductor()

  const isEmpty = status === 'empty'
  const isError = status === 'error'
  const controlsDisabled = isEmpty || isError
  const isPlaying = status === 'playing'
  const isBlocked = status === 'blocked'

  let message: string | null = null
  if (isEmpty) message = 'Sin canciones disponibles'
  else if (isError) message = 'No se pudo reproducir la música'

  return (
    <>
      <div
        role="group"
        aria-label="Reproductor de música"
        className="fixed right-4 top-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-0.5 rounded-full border border-[#B08D57]/40 bg-[#1F0C0F]/85 py-0.5 pl-3 pr-0.5 text-xs text-[#F7F2E8] shadow-lg shadow-black/40 backdrop-blur-md sm:gap-1 sm:py-1 sm:pl-4 sm:pr-1 sm:text-sm"
      >
        <span className="text-[#DFC28D]" aria-hidden="true">
          <Music className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
        </span>
        <div className="min-w-0 px-1 leading-tight">
          <span className="block text-[0.7rem] uppercase tracking-wide text-[#CBBFA9]">
            {isEmpty ? TITULO_CANCION_PLACEHOLDER : 'Canción'}
          </span>
          {/* Announces the title when the song changes (Req 4.5). */}
          <span
            aria-live="polite"
            aria-atomic="true"
            className="block max-w-[8.5rem] truncate font-medium text-[#F7F2E8] sm:max-w-[16rem]"
          >
            {message ??
              (currentSong ? (
                <>
                  {currentSong.titulo}
                  {currentSong.artista ? (
                    <span className="font-normal text-[#CBBFA9]"> · {currentSong.artista}</span>
                  ) : null}
                </>
              ) : (
                ''
              ))}
          </span>
        </div>

        <button
          type="button"
          className={BUTTON}
          onClick={togglePause}
          disabled={controlsDisabled}
          aria-pressed={!isPlaying && !controlsDisabled}
          aria-label={isPlaying ? 'Pausar música' : 'Reanudar música'}
        >
          {isPlaying ? (
            <Pause aria-hidden="true" className="h-5 w-5" />
          ) : (
            <Play aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
        <button
          type="button"
          className={BUTTON}
          onClick={skipNext}
          disabled={controlsDisabled}
          aria-label="Siguiente canción"
        >
          <SkipForward aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      {isBlocked ? (
        <button
          type="button"
          onClick={togglePause}
          className={`fixed bottom-4 right-4 z-40 inline-flex h-12 min-w-11 items-center justify-center rounded-full border border-[#B08D57]/60 bg-[#8C6B32] px-5 text-sm font-medium text-[#F6F1E7] shadow-lg hover:bg-[#735626] ${FOCUS}`}
        >
          Activar música
        </button>
      ) : null}
    </>
  )
}
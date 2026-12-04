'use client'

import { useReproductor } from './reproductor-provider'

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

const BUTTON =
  `inline-flex h-11 min-h-11 w-11 min-w-11 items-center justify-center rounded-full ` +
  `text-ink transition-colors hover:bg-paper-dark disabled:cursor-not-allowed ` +
  `disabled:opacity-50 ${FOCUS}`

function NoteIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  )
}

function NextIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
    </svg>
  )
}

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
        className="fixed right-3 top-3 z-50 flex max-w-[calc(100vw-1.5rem)] items-center gap-1 rounded-full border border-accent-soft bg-cream/95 py-1 pl-4 pr-1 shadow-md backdrop-blur"
      >
        <span className="text-accent" aria-hidden="true">
          <NoteIcon />
        </span>
        <div className="min-w-0 pr-1 leading-tight">
          <span className="block text-xs text-ink-soft">canción</span>
          {/* Announces the title when the song changes (Req 4.5). */}
          <span
            aria-live="polite"
            aria-atomic="true"
            className="block max-w-[10rem] truncate text-sm font-medium text-ink sm:max-w-[16rem]"
          >
            {message ??
              (currentSong ? (
                <>
                  {currentSong.titulo}
                  {currentSong.artista ? (
                    <span className="font-normal text-ink-soft"> · {currentSong.artista}</span>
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
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button
          type="button"
          className={BUTTON}
          onClick={skipNext}
          disabled={controlsDisabled}
          aria-label="Siguiente canción"
        >
          <NextIcon />
        </button>
      </div>

      {isBlocked ? (
        <button
          type="button"
          onClick={togglePause}
          className={`fixed bottom-4 right-4 z-50 inline-flex h-12 min-w-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-cream shadow-lg hover:brightness-110 ${FOCUS}`}
        >
          Activar música
        </button>
      ) : null}
    </>
  )
}

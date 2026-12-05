'use client'

import { useCallback, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Recuerdo, RecuerdoViewModel } from '@/lib/sanity/types'
import { buildViewModels } from './build-view-models'
import { chunkIntoRows } from './chunk-rows'
import { ModalDetalle } from './modal-detalle'
import { TarjetaRecuerdo } from './tarjeta-recuerdo'

export interface GaleriaProps {
  recuerdos: readonly Recuerdo[]
  /** Muestra solo los primeros N recuerdos (los destacados de la pagina principal). */
  limite?: number
  /**
   * "destacada": filas de 3 y 2 en escritorio, una columna en movil.
   * "completa": grilla responsiva con todos los recuerdos (/galeria).
   */
  variante?: 'destacada' | 'completa'
  /** Muestra el enlace "Ir a galeria" arriba a la derecha. */
  enlaceGaleria?: boolean
}

export function Galeria({
  recuerdos,
  limite,
  variante = 'destacada',
  enlaceGaleria = false,
}: GaleriaProps) {
  const items = useMemo(() => {
    const todos = buildViewModels(recuerdos)
    return limite ? todos.slice(0, limite) : todos
  }, [recuerdos, limite])
  const rows = useMemo(() => chunkIntoRows(items), [items])

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selectedIndex = items.findIndex((r) => r.id === selectedId)
  const selected = selectedIndex >= 0 ? items[selectedIndex] : null

  const handleOpen = useCallback((recuerdo: RecuerdoViewModel) => setSelectedId(recuerdo.id), [])
  const handleClose = useCallback(() => setSelectedId(null), [])
  const handlePrev = useCallback(() => {
    if (selectedIndex < 0) return
    setSelectedId(items[(selectedIndex - 1 + items.length) % items.length].id)
  }, [items, selectedIndex])
  const handleNext = useCallback(() => {
    if (selectedIndex < 0) return
    setSelectedId(items[(selectedIndex + 1) % items.length].id)
  }, [items, selectedIndex])

  if (items.length === 0) {
    return (
      <section aria-label="Galería de recuerdos" className="px-4 py-16 text-center">
        <p className="font-read text-lg text-ink-soft">Pronto habrá recuerdos aquí</p>
      </section>
    )
  }

  const renderTarjeta = (recuerdo: RecuerdoViewModel, priority: boolean) => (
    <TarjetaRecuerdo recuerdo={recuerdo} onOpen={handleOpen} priority={priority} />
  )

  return (
    <section
      aria-label="Galería de recuerdos"
      className="mx-auto w-full max-w-6xl px-4 pb-12 pt-2 sm:px-6 sm:pb-16 sm:pt-4"
    >
      {enlaceGaleria ? (
        <div className="mb-4 flex justify-end">
          <Link
            href="/galeria"
            className="group inline-flex min-h-11 items-center gap-2 font-read text-sm font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Ir a galería
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      ) : null}

      {variante === 'completa' ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
          {items.map((recuerdo, i) => (
            <div key={recuerdo.id} className="mx-auto w-full max-w-sm sm:max-w-none">
              {renderTarjeta(recuerdo, i < 3)}
            </div>
          ))}
        </div>
      ) : (
        // Movil: una columna centrada. Escritorio: filas de 3 y 2 centradas.
        <div className="mx-auto flex w-full max-w-sm flex-col gap-6 md:max-w-none md:gap-12">
          {rows.map((row, rowIndex) => (
            <div
              key={row[0].id}
              className="flex flex-col gap-6 md:flex-row md:justify-center md:gap-10"
            >
              {row.map((recuerdo, i) => (
                <div key={recuerdo.id} className="w-full md:w-[calc((100%-5rem)/3)]">
                  {renderTarjeta(recuerdo, rowIndex === 0)}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      <ModalDetalle
        recuerdo={selected}
        onClose={handleClose}
        onPrev={items.length > 1 ? handlePrev : undefined}
        onNext={items.length > 1 ? handleNext : undefined}
      />
    </section>
  )
}

export default Galeria
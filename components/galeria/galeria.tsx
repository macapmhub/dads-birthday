'use client'

import { useCallback, useMemo, useState } from 'react'
import type { Recuerdo, RecuerdoViewModel } from '@/lib/sanity/types'
import { buildRows } from './build-view-models'
import { ModalDetalle } from './modal-detalle'
import { TarjetaRecuerdo } from './tarjeta-recuerdo'

export interface GaleriaProps {
  recuerdos: readonly Recuerdo[]
}

export function Galeria({ recuerdos }: GaleriaProps) {
  const rows = useMemo(() => buildRows(recuerdos), [recuerdos])
  const [selected, setSelected] = useState<RecuerdoViewModel | null>(null)

  const handleOpen = useCallback((recuerdo: RecuerdoViewModel) => {
    setSelected(recuerdo)
  }, [])
  const handleClose = useCallback(() => setSelected(null), [])

  if (rows.length === 0) {
    return (
      <section aria-label="Galería de recuerdos" className="px-4 py-16 text-center">
        <p className="text-lg text-neutral-600">Pronto habrá recuerdos aquí</p>
      </section>
    )
  }

  return (
    <section aria-label="Galería de recuerdos" className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="flex flex-col gap-10">
        {rows.map((row, rowIndex) => (
          // One column on narrow screens, two on small/tablet, centered flex row on desktop.
          <div
            key={row[0].id}
            className="grid grid-cols-1 gap-8 min-[480px]:grid-cols-2 md:flex md:justify-center md:gap-10"
          >
            {row.map((recuerdo, i) => (
              <div key={recuerdo.id} className="md:w-[calc((100%-5rem)/3)]">
                <TarjetaRecuerdo
                  recuerdo={recuerdo}
                  onOpen={handleOpen}
                  priority={rowIndex === 0 && i === 0}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
      <ModalDetalle recuerdo={selected} onClose={handleClose} />
    </section>
  )
}

export default Galeria

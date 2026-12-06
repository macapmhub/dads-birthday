"use client";

import { Fragment, useEffect, useId, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PortableText } from "@portabletext/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { RecuerdoViewModel } from "@/lib/sanity/types";
import { portableTextComponents } from "@/components/portable-text-components";
import { BISEL_FOTO, MarcoClasico } from "@/components/marco-clasico";
import { FotoPendiente } from "./foto-pendiente";

export interface ModalDetalleProps {
  /** Recuerdo to show; `null` keeps the modal closed. */
  recuerdo: RecuerdoViewModel | null;
  onClose: () => void;
  /** Cuando existen, se muestran las flechas y funcionan ArrowLeft / ArrowRight. */
  onPrev?: () => void;
  onNext?: () => void;
  /** Numero de catalogo (1, 2...). Si se indica, la placa muestra "Obra N° 01". */
  numero?: number;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/** Botones circulares vino oscuro con borde y texto dorado (X, <, >). */
const CONTROL =
  "flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#B08D57]/45 bg-[#1A080B]/90 text-[#E5C687] shadow-md transition-all hover:bg-[#3A181D] hover:text-[#F7F2E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5C687]";

export function ModalDetalle({ recuerdo, onClose, onPrev, onNext, numero }: ModalDetalleProps) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const onPrevRef = useRef(onPrev);
  const onNextRef = useRef(onNext);
  const titleId = useId();
  const open = recuerdo !== null;

  useEffect(() => {
    onCloseRef.current = onClose;
    onPrevRef.current = onPrev;
    onNextRef.current = onNext;
  }, [onClose, onPrev, onNext]);

  // Scroll lock, keyboard (Escape / arrows), and focus return to the opener (Req 7.10, 7.11).
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
      } else if (e.key === "ArrowLeft") {
        onPrevRef.current?.();
      } else if (e.key === "ArrowRight") {
        onNextRef.current?.();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (opener && opener.isConnected) opener.focus();
    };
  }, [open]);

  // Move focus into the dialog when it opens (Req 7.12). Navigating keeps the focus where it is.
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  // Focus trap (Req 7.12).
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !panel.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  };

  // Req 7.9: 200-500 ms. Req 13.2: opacity only, <= 150 ms with reduced motion.
  const duration = reduceMotion ? 0.12 : 0.3;
  const panelInitial = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 24, scale: 0.97 };
  const panelShown = reduceMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0, scale: 1 };

  // Etiqueta de la placa: numero de obra, titulo y fecha (los que existan).
  const etiqueta: React.ReactNode[] = [];
  if (recuerdo && numero !== undefined) {
    etiqueta.push(<span key="n">Obra N° {String(numero).padStart(2, "0")}</span>);
  }
  if (recuerdo?.titulo) {
    etiqueta.push(
      <h2 key="t" id={titleId} className="inline">
        {recuerdo.titulo}
      </h2>,
    );
  }
  if (recuerdo?.fechaFormateada) {
    etiqueta.push(<span key="f">{recuerdo.fechaFormateada}</span>);
  }

  return (
    <AnimatePresence>
      {recuerdo && (
        <motion.div
          key="modal-detalle-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Detalle del recuerdo"
            aria-labelledby={recuerdo.titulo ? titleId : undefined}
            className="relative flex max-h-[90vh] w-full max-w-lg flex-col items-center overflow-hidden rounded-md border border-[#B08D57]/50 bg-[#2A0F13] px-6 py-6 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:max-w-xl sm:px-10 sm:py-8"
            initial={panelInitial}
            animate={panelShown}
            exit={panelInitial}
            transition={{ duration, ease: "easeOut" }}
            onKeyDown={handleKeyDown}
          >
            {/* Unico foco cenital calido sobre la sala */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,214,170,0.24),transparent_65%)]"
            />

            <button
              ref={closeRef}
              type="button"
              aria-label="Cerrar"
              onClick={onClose}
              className={`${CONTROL} absolute right-3 top-3 z-20`}
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>

            {/* Cuadro iluminado: foto completa, sin recortes ni franjas negras. */}
            <div className="relative flex w-full justify-center px-7 pt-6 sm:px-3 sm:pt-4">
              <MarcoClasico className="max-w-full border-[20px] sm:border-[26px]">
                {recuerdo.imageUrl ? (
                  <Image
                    src={recuerdo.imageUrl}
                    alt={recuerdo.alt}
                    width={recuerdo.imageWidth ?? 1200}
                    height={recuerdo.imageHeight ?? 900}
                    sizes="(min-width: 640px) 520px, 90vw"
                    className={`block h-auto max-h-[44vh] w-auto max-w-full object-contain sm:max-h-[48vh] ${BISEL_FOTO}`}
                    priority
                  />
                ) : (
                  <div
                    className={`aspect-[4/3] max-h-[44vh] w-[min(62vw,24rem)] overflow-hidden sm:max-h-[48vh] ${BISEL_FOTO}`}
                  >
                    <FotoPendiente />
                  </div>
                )}
              </MarcoClasico>
            </div>
            {onPrev ? (
              <button
                type="button"
                aria-label="Recuerdo anterior"
                onClick={onPrev}
                className={`${CONTROL} absolute left-2.5 top-[34%] z-20 -translate-y-1/2`}
              >
                <ChevronLeft aria-hidden="true" className="h-6 w-6" />
              </button>
            ) : null}
            {onNext ? (
              <button
                type="button"
                aria-label="Recuerdo siguiente"
                onClick={onNext}
                className={`${CONTROL} absolute right-2.5 top-[34%] z-20 -translate-y-1/2`}
              >
                <ChevronRight aria-hidden="true" className="h-6 w-6" />
              </button>
            ) : null}

            {/* Placa museografica: etiqueta, divisor y dedicatoria completa. */}
            <div className="placa-museo relative mt-4 w-full max-w-md text-center text-[#29221C] drop-shadow-xl">
              {etiqueta.length > 0 ? (
                <>
                  <div className="font-read mb-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8C6B32]">
                    {etiqueta.map((nodo, i) => (
                      <Fragment key={i}>
                        {i > 0 ? " · " : null}
                        {nodo}
                      </Fragment>
                    ))}
                  </div>
                  <div aria-hidden="true" className="mx-auto my-2 h-px w-12 bg-[#B08D57]/40" />
                </>
              ) : null}
              <div className="font-read max-h-[16vh] space-y-2 overflow-y-auto px-2 text-sm leading-relaxed sm:text-base">
                <PortableText value={recuerdo.mensaje} components={portableTextComponents} />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ModalDetalle;

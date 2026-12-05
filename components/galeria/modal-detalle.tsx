"use client";

import { useEffect, useId, useRef } from "react";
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
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/** Botones circulares calidos (X, <, >). */
const CONTROL =
  "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#B08D57] bg-[#F6F1E7] text-[#29221C] shadow-md transition-all hover:bg-[#EFE6D5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC28D]";

export function ModalDetalle({ recuerdo, onClose, onPrev, onNext }: ModalDetalleProps) {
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

  return (
    <AnimatePresence>
      {recuerdo && (
        <motion.div
          key="modal-detalle-backdrop"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#14110F]/85 p-2 backdrop-blur-sm sm:p-6"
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
            className="relative w-[94vw] max-w-3xl"
            initial={panelInitial}
            animate={panelShown}
            exit={panelInitial}
            transition={{ duration, ease: "easeOut" }}
            onKeyDown={handleKeyDown}
          >
            <button
              ref={closeRef}
              type="button"
              aria-label="Cerrar"
              onClick={onClose}
              className={`${CONTROL} absolute right-1 top-1 z-30 sm:right-2 sm:top-2`}
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>

            {/* Contenido desplazable; los controles quedan fijos fuera de el. */}
            <div className="max-h-[90vh] overflow-y-auto overscroll-contain px-1 pb-1 pt-14 sm:px-2 sm:pt-16">
              {/* Cuadro iluminado: foto completa, sin recortes ni franjas negras. */}
              <div className="relative mx-auto flex w-fit max-w-full items-center justify-center">
                <MarcoClasico className="max-w-full sm:p-4">
                  {recuerdo.imageUrl ? (
                    <Image
                      src={recuerdo.imageUrl}
                      alt={recuerdo.alt}
                      width={recuerdo.imageWidth ?? 1200}
                      height={recuerdo.imageHeight ?? 900}
                      sizes="(min-width: 768px) 700px, 90vw"
                      className={`block h-auto max-h-[55vh] w-auto max-w-full object-contain ${BISEL_FOTO}`}
                      priority
                    />
                  ) : (
                    <div
                      className={`aspect-[4/3] max-h-[55vh] w-[78vw] max-w-xl overflow-hidden ${BISEL_FOTO}`}
                    >
                      <FotoPendiente />
                    </div>
                  )}
                </MarcoClasico>
                {onPrev ? (
                  <button
                    type="button"
                    aria-label="Recuerdo anterior"
                    onClick={onPrev}
                    className={`${CONTROL} absolute left-1 top-1/2 z-20 -translate-y-1/2 sm:-left-3`}
                  >
                    <ChevronLeft aria-hidden="true" className="h-6 w-6" />
                  </button>
                ) : null}
                {onNext ? (
                  <button
                    type="button"
                    aria-label="Recuerdo siguiente"
                    onClick={onNext}
                    className={`${CONTROL} absolute right-1 top-1/2 z-20 -translate-y-1/2 sm:-right-3`}
                  >
                    <ChevronRight aria-hidden="true" className="h-6 w-6" />
                  </button>
                ) : null}
              </div>

              {/* Cartela de museo: ficha de la obra con el mensaje completo. */}
              <div className="mx-auto mt-5 w-full max-w-2xl border-t-4 border-[#B08D57] bg-[#F6F1E7] p-5 text-[#29221C] shadow-lg sm:mt-6 sm:p-7">
                <span className="font-read mb-2 block text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#7A5B27]">
                  Ficha de la obra
                </span>
                {recuerdo.titulo && (
                  <h2
                    id={titleId}
                    className="font-display text-2xl italic leading-tight text-[#29221C] sm:text-3xl"
                  >
                    {recuerdo.titulo}
                  </h2>
                )}
                {recuerdo.fechaFormateada && (
                  <p className="font-read mt-1 text-sm tracking-wide text-[#5C4D3C]">
                    {recuerdo.fechaFormateada}
                  </p>
                )}
                <div
                  aria-hidden="true"
                  className="my-4 h-px w-16 bg-gradient-to-r from-[#B08D57] to-transparent"
                />
                <div className="font-read space-y-3 text-base leading-relaxed text-[#29221C] sm:text-lg">
                  <PortableText value={recuerdo.mensaje} components={portableTextComponents} />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ModalDetalle;
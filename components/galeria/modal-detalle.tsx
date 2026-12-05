"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PortableText } from "@portabletext/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { RecuerdoViewModel } from "@/lib/sanity/types";
import { portableTextComponents } from "@/components/portable-text-components";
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
  "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-amber-900/15 bg-[#FCF9F2]/95 text-stone-700 shadow-sm transition-all hover:bg-amber-50 hover:text-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800";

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
          className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/70 p-2 backdrop-blur-sm sm:p-6"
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
            className="relative flex max-h-[94dvh] w-[92vw] max-w-2xl flex-col overflow-hidden rounded-sm border border-amber-900/15 bg-[#FCF9F2] shadow-2xl"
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
              className={`${CONTROL} absolute right-2 top-2 z-30`}
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>

            {/* Foto revelada: se muestra completa, sin recortes ni franjas negras. */}
            <div className="relative flex shrink-0 items-center justify-center bg-[#F5EFE6] p-4 sm:p-6">
              {recuerdo.imageUrl ? (
                <Image
                  src={recuerdo.imageUrl}
                  alt={recuerdo.alt}
                  width={recuerdo.imageWidth ?? 1200}
                  height={recuerdo.imageHeight ?? 900}
                  sizes="(min-width: 672px) 620px, 92vw"
                  className="h-auto max-h-[58vh] w-auto max-w-full rounded-sm border-4 border-white object-contain shadow-md"
                  priority
                />
              ) : (
                <div className="aspect-[4/3] max-h-[58vh] w-full overflow-hidden rounded-sm border-4 border-white shadow-md">
                  <FotoPendiente />
                </div>
              )}
              {onPrev ? (
                <button
                  type="button"
                  aria-label="Recuerdo anterior"
                  onClick={onPrev}
                  className={`${CONTROL} absolute left-2 top-1/2 z-20 -translate-y-1/2`}
                >
                  <ChevronLeft aria-hidden="true" className="h-6 w-6" />
                </button>
              ) : null}
              {onNext ? (
                <button
                  type="button"
                  aria-label="Recuerdo siguiente"
                  onClick={onNext}
                  className={`${CONTROL} absolute right-2 top-1/2 z-20 -translate-y-1/2`}
                >
                  <ChevronRight aria-hidden="true" className="h-6 w-6" />
                </button>
              ) : null}
            </div>

            {/* Nota personal */}
            <div className="min-h-0 flex-1 overflow-y-auto border-t border-amber-900/10 bg-[#FCF9F2] p-6 text-center sm:p-8 sm:text-left">
              {recuerdo.titulo && (
                <h2
                  id={titleId}
                  className="font-hand mb-2 text-2xl leading-tight text-amber-800 sm:text-3xl"
                >
                  {recuerdo.titulo}
                </h2>
              )}
              {recuerdo.fechaFormateada && (
                <p
                  className={`font-hand ${
                    recuerdo.titulo
                      ? "mb-3 text-lg text-stone-500"
                      : "mb-2 text-2xl text-amber-800 sm:text-3xl"
                  }`}
                >
                  {recuerdo.fechaFormateada}
                </p>
              )}
              <div className="font-read space-y-3 text-base leading-relaxed text-stone-700 sm:text-lg">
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
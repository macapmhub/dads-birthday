"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PortableText } from "@portabletext/react";
import type { RecuerdoViewModel } from "@/lib/sanity/types";

export interface ModalDetalleProps {
  /** Recuerdo to show; `null` keeps the modal closed. */
  recuerdo: RecuerdoViewModel | null;
  onClose: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export function ModalDetalle({ recuerdo, onClose }: ModalDetalleProps) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const open = recuerdo !== null;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Scroll lock, Escape, and focus return to the opener (Req 7.10, 7.11).
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (opener && opener.isConnected) opener.focus();
    };
  }, [open]);

  // Move focus into the dialog when it opens (Req 7.12).
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open, recuerdo?.id]);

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
          className="fixed inset-0 z-50 flex items-stretch justify-center bg-ink/70 md:items-center md:p-6"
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
            className="relative flex h-dvh w-full flex-col overflow-hidden bg-cream shadow-2xl md:h-auto md:max-h-[90dvh] md:max-w-2xl md:rounded-lg"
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
              className="absolute right-2 top-2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-cream/90 text-2xl leading-none text-ink shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span aria-hidden="true">×</span>
            </button>

            {/* Image stays pinned while the message scrolls (Req 7.3, 7.5).
                Mobile: 40% of the dialog height, leaving >= 60% (>= 40% required) for the message (Req 7.15). */}
            <div className="sticky top-0 z-10 h-[40dvh] shrink-0 bg-paper-dark md:h-[50dvh] md:max-h-[420px]">
              <Image
                src={recuerdo.imageUrl}
                alt={recuerdo.alt}
                fill
                sizes="(min-width: 768px) 672px, 100vw"
                className="object-contain"
                priority
              />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 font-read text-ink">
              {recuerdo.titulo && (
                <h2 id={titleId} className="mb-1 text-xl font-semibold">
                  {recuerdo.titulo}
                </h2>
              )}
              {recuerdo.fechaFormateada && (
                <p className="mb-3 text-sm text-ink-soft">
                  {recuerdo.fechaFormateada}
                </p>
              )}
              <div className="space-y-3 leading-relaxed">
                <PortableText value={recuerdo.mensaje} />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ModalDetalle;

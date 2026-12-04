import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { RecuerdoViewModel } from "@/lib/sanity/types";

const motionPref = vi.hoisted(() => ({ reduce: false }));

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

vi.mock("framer-motion", async () => {
  const actual = await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return { ...actual, useReducedMotion: () => motionPref.reduce };
});

import { ModalDetalle } from "./modal-detalle";
import { TarjetaRecuerdo } from "./tarjeta-recuerdo";

const recuerdo: RecuerdoViewModel = {
  id: "r1",
  titulo: "Playa",
  imageUrl: "https://cdn.sanity.io/images/p/d/img-100x100.jpg",
  alt: "Una playa",
  mensaje: [
    {
      _type: "block",
      _key: "k1",
      style: "normal",
      markDefs: [],
      children: [{ _type: "span", _key: "s1", text: "Hola", marks: [] }],
    },
  ],
  fechaFormateada: "3 de diciembre de 2026",
  rotationDeg: 2.5,
};

function Harness({ onClose }: { onClose?: () => void }) {
  const [open, setOpen] = useState<RecuerdoViewModel | null>(null);
  return (
    <>
      <button onClick={() => setOpen(recuerdo)}>opener</button>
      <ModalDetalle
        recuerdo={open}
        onClose={() => {
          onClose?.();
          setOpen(null);
        }}
      />
    </>
  );
}

function openModal() {
  const opener = screen.getByText("opener");
  opener.focus();
  fireEvent.click(opener);
  return opener;
}

beforeEach(() => {
  motionPref.reduce = false;
  // jsdom lacks IntersectionObserver; this one never reports intersection.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    },
  );
});
afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
});

describe("ModalDetalle", () => {
  it("exposes dialog semantics and moves focus to the close button (7.12, 13.4)", () => {
    render(<Harness />);
    openModal();
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.getAttribute("aria-labelledby")).toBeTruthy();
    expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)?.textContent).toBe("Playa");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cerrar" }));
  });

  it("locks body scroll while open and restores it on close (7.10)", () => {
    render(<Harness />);
    openModal();
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(document.body.style.overflow).toBe("");
  });

  it("closes with the X button and returns focus to the opener (7.10, 7.11)", () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const opener = openModal();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
  });

  it("closes with Escape and returns focus to the opener (7.10, 7.11)", () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const opener = openModal();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
  });

  it("closes on outside (backdrop) click but not on panel click (7.10, 7.11)", () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const opener = openModal();
    const dialog = screen.getByRole("dialog");
    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(dialog.parentElement!);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(opener);
  });

  it("traps Tab focus inside the dialog (7.12)", () => {
    render(<Harness />);
    openModal();
    const dialog = screen.getByRole("dialog");
    const close = screen.getByRole("button", { name: "Cerrar" });
    // Only focusable element is the close button: Tab and Shift+Tab stay on it.
    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(close);
  });

  it("wraps focus when it has escaped the dialog (7.12)", () => {
    render(<Harness />);
    const opener = openModal();
    const dialog = screen.getByRole("dialog");
    opener.focus();
    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("with reduced motion, still opens and closes (13.2)", () => {
    motionPref.reduce = true;
    render(<Harness />);
    openModal();
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.body.style.overflow).toBe("");
  });
});

describe("TarjetaRecuerdo motion preferences", () => {
  it("animates entrance when motion is allowed and keeps rotation (13.1)", () => {
    render(<TarjetaRecuerdo recuerdo={recuerdo} onOpen={() => {}} />);
    const btn = screen.getByRole("button");
    expect(btn.style.opacity).toBe("0");
    expect(btn.style.transform).toContain("rotate(2.5deg)");
  });

  it("disables entrance animation with reduced motion but keeps rotation (13.1, 13.2)", () => {
    motionPref.reduce = true;
    render(<TarjetaRecuerdo recuerdo={recuerdo} onOpen={() => {}} />);
    const btn = screen.getByRole("button");
    expect(btn.style.opacity).not.toBe("0");
    expect(btn.style.transform).not.toContain("translateY");
    expect(btn.style.transform).toContain("rotate(2.5deg)");
  });
});

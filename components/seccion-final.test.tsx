import { afterEach, describe, expect, it } from "vitest";
import * as fc from "fast-check";
import { cleanup, render } from "@testing-library/react";
import { SeccionFinal } from "./seccion-final";
import type { PortableTextBlock } from "@/lib/sanity/types";

afterEach(cleanup);

const word = fc.stringMatching(/^[A-Za-z]{3,20}$/);

/** Non-empty portable text: one block per generated paragraph. */
const textoArb = fc.array(word, { minLength: 1, maxLength: 3 }).map(
  (paras): PortableTextBlock[] =>
    paras.map((t, i) => ({
      _type: "block",
      _key: `k${i}`,
      style: "normal",
      markDefs: [],
      children: [{ _type: "span", _key: `s${i}`, text: t, marks: [] }],
    })),
);
const textoAbsentArb = fc.constantFrom<PortableTextBlock[] | undefined>(undefined, []);
const tituloArb = fc.oneof(
  word.map((w) => `T ${w}`),
  fc.constantFrom<string | undefined>("", undefined),
);
const imagenArb = fc.oneof(
  fc.constant({
    _type: "image" as const,
    asset: { _ref: "image-abc123-800x600-jpg" },
    alt: "Foto dedicatoria",
  }),
  fc.constant(undefined),
);

describe("SeccionFinal", () => {
  /**
   * Feature: birthday-photo-blog, Property 13: Final section renders conditionally and completely based on configured fields
   * **Validates: Requirements 8.1, 8.2, 8.5, 8.6, 8.7**
   */
  it("omits section without text; otherwise renders text, title iff non-empty, image iff present", () => {
    fc.assert(
      fc.property(
        fc.oneof(textoArb, textoAbsentArb),
        tituloArb,
        imagenArb,
        (texto, titulo, imagen) => {
          const { container, unmount } = render(
            <SeccionFinal
              config={{
                textoSeccionInferior: texto,
                tituloSeccionInferior: titulo,
                imagenSeccionInferior: imagen as never,
              }}
            />,
          );
          let ok: boolean;
          if (!texto || texto.length === 0) {
            ok = container.innerHTML === "";
          } else {
            const content = container.textContent ?? "";
            const textOk = texto.every((b) =>
              content.includes((b.children as { text: string }[])[0].text),
            );
            const h2 = container.querySelector("h2");
            const titleOk = titulo ? h2?.textContent === titulo : h2 === null;
            const img = container.querySelector("img");
            const imgOk = imagen ? img !== null : img === null;
            ok = container.querySelector("section") !== null && textOk && titleOk && imgOk;
          }
          unmount();
          return ok;
        },
      ),
      { numRuns: 100 },
    );
  });

  /**
   * Feature: birthday-photo-blog, Property 14: Portable Text rendering preserves paragraph structure
   * **Validates: Requirements 8.8**
   */
  it("preserves paragraph count and order of Portable Text blocks", () => {
    const parasArb = fc.array(word, { minLength: 1, maxLength: 8 });
    fc.assert(
      fc.property(parasArb, (paras) => {
        const texto: PortableTextBlock[] = paras.map((t, i) => ({
          _type: "block",
          _key: `k${i}`,
          style: "normal",
          markDefs: [],
          children: [{ _type: "span", _key: `s${i}`, text: t, marks: [] }],
        }));
        const { container, unmount } = render(
          <SeccionFinal config={{ textoSeccionInferior: texto }} />,
        );
        const rendered = Array.from(container.querySelectorAll("p")).map(
          (p) => p.textContent,
        );
        unmount();
        return (
          rendered.length === paras.length &&
          rendered.every((t, i) => t === paras[i])
        );
      }),
      { numRuns: 100 },
    );
  });

  it("renders nothing when text is absent even with title and image", () => {
    const { container } = render(
      <SeccionFinal
        config={{
          tituloSeccionInferior: "Titulo",
          imagenSeccionInferior: { asset: { _ref: "image-abc123-800x600-jpg" } } as never,
        }}
      />,
    );
    expect(container.innerHTML).toBe("");
  });
});

describe("SeccionFinal: maqueta de ejemplo", () => {
  const texto: PortableTextBlock[] = [
    {
      _type: "block",
      _key: "k",
      style: "normal",
      markDefs: [],
      children: [{ _type: "span", _key: "s", text: "Querido Papá", marks: [] }],
    },
  ];

  it("dibuja el cuadro gris 'Foto pendiente' (sin <img>) cuando se pide", () => {
    const { container } = render(
      <SeccionFinal config={{ textoSeccionInferior: texto }} placeholderImagen />,
    );
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toContain("Foto pendiente");
    expect(container.querySelector(".aspect-\\[3\\/4\\]")).not.toBeNull();
    expect(container.querySelector(".md\\:col-span-7")).not.toBeNull();
    expect(container.querySelector(".md\\:col-span-5")).not.toBeNull();
  });

  it("la foto real se muestra entera con su proporción original, sin recorte", () => {
    for (const [ref, w, h] of [
      ["image-abc123-800x600-jpg", "800", "600"], // horizontal
      ["image-def456-600x800-png", "600", "800"], // vertical
    ] as const) {
      const { container, unmount } = render(
        <SeccionFinal
          config={{
            textoSeccionInferior: texto,
            imagenSeccionInferior: { asset: { _ref: ref }, alt: "Familia" } as never,
          }}
        />,
      );
      const img = container.querySelector("img")!;
      expect(img.getAttribute("width")).toBe(w);
      expect(img.getAttribute("height")).toBe(h);
      expect(img.className).not.toContain("object-cover");
      expect(container.querySelector(".aspect-\\[3\\/4\\]")).toBeNull();
      unmount();
    }
  });

  const bloque = (key: string, text: string): PortableTextBlock => ({
    _type: "block",
    _key: key,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `s${key}`, text, marks: [] }],
  });

  it("la carta usa .carta-dedicatoria, sin alturas fijas, y el emoji de corazón pasa a icono", () => {
    const { container } = render(
      <SeccionFinal
        config={{
          tituloSeccionInferior: "Feliz cumpleaños, papá ❤️",
          textoSeccionInferior: [bloque("a", "Hola papá"), bloque("b", "Feliz cumpleaños. ❤️")],
        }}
      />,
    );
    const carta = container.querySelector(".carta-dedicatoria")!;
    expect(carta).not.toBeNull();
    expect(carta.className).not.toMatch(/(^|\s)(h-|max-h-|min-h-)/);
    expect(container.textContent).not.toMatch(/[❤♥]/u);
    const h2 = container.querySelector("h2")!;
    expect(h2.textContent).toBe("Feliz cumpleaños, papá");
    expect(h2.querySelector("svg")).not.toBeNull();
    const ps = container.querySelectorAll("p");
    expect(ps).toHaveLength(2);
    expect(ps[1].textContent).toBe("Feliz cumpleaños. ");
    expect(ps[1].querySelector("svg")).not.toBeNull();
  });

  it("el cierre «Con todo mi amor…» del texto se muestra como firma manuscrita, sin repetirse", () => {
    const { container } = render(
      <SeccionFinal
        config={{
          textoSeccionInferior: [bloque("a", "Hola papá"), bloque("b", "Con todo mi amor, tu hija, Maquita.")],
        }}
      />,
    );
    expect(container.querySelectorAll("p")).toHaveLength(1);
    const firma = container.querySelector(".font-hand")!;
    expect(firma.textContent).toBe("Con todo mi amor, tu hija, Maquita.");
    expect(container.textContent!.match(/Con todo mi amor/g)).toHaveLength(1);
  });

  it("sin cierre en el texto usa la prop firma o la firma por defecto", () => {
    const base = { textoSeccionInferior: [bloque("a", "Hola papá")] };
    const por_defecto = render(<SeccionFinal config={base} />);
    expect(por_defecto.container.querySelector(".font-hand")!.textContent).toBe("Con todo mi amor, tu hija");
    por_defecto.unmount();
    const propia = render(<SeccionFinal config={base} firma="Tu Maqui" />);
    expect(propia.container.querySelector(".font-hand")!.textContent).toBe("Tu Maqui");
  });

  it("por defecto no dibuja el cuadro gris (sección centrada sin foto)", () => {
    const { container } = render(<SeccionFinal config={{ textoSeccionInferior: texto }} />);
    expect(container.textContent).not.toContain("Foto pendiente");
  });

  it("sin texto no muestra nada aunque se pida el cuadro gris", () => {
    const { container } = render(<SeccionFinal config={{}} placeholderImagen />);
    expect(container.innerHTML).toBe("");
  });
});
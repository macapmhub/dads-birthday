import { afterEach, describe, expect, it } from "vitest";
import * as fc from "fast-check";
import { cleanup, render } from "@testing-library/react";
import { Hero, HERO_FALLBACK_TITLE } from "./hero";

afterEach(cleanup);

const nonBlank = fc.string({ minLength: 1, maxLength: 80 }).filter((s) => s.trim().length > 0);
const emptyish = fc.constantFrom<string | null | undefined>("", null, undefined);

describe("Hero", () => {
  /**
   * Feature: birthday-photo-blog, Property 6: Hero renders configured text with correct fallback and optional subtitle
   * **Validates: Requirements 5.1, 5.2, 5.3, 5.4**
   */
  it("renders title verbatim or fallback, and subtitle iff non-empty", () => {
    fc.assert(
      fc.property(
        fc.oneof(nonBlank, emptyish),
        fc.oneof(nonBlank, emptyish),
        (titulo, sub) => {
          const { container, unmount } = render(
            <Hero tituloPrincipal={titulo} subtitulo={sub} />,
          );
          const h1 = container.querySelector("h1");
          const p = container.querySelector("p");

          const titleOk = titulo && titulo.trim()
            ? h1?.textContent === titulo
            : h1?.textContent === HERO_FALLBACK_TITLE;
          const subOk = sub && sub.trim()
            ? p?.textContent === sub
            : p === null;

          unmount();
          return Boolean(titleOk) && subOk;
        },
      ),
      { numRuns: 100 },
    );
  });

  it("renders the fallback title with no subtitle when config is empty", () => {
    const { container } = render(<Hero />);
    expect(container.querySelector("h1")?.textContent).toBe("¡Feliz Cumpleaños Papá!");
    expect(container.querySelector("p")).toBeNull();
  });
});

describe("Hero: frase introductoria", () => {
  it("el subtítulo se muestra en cursiva suave y el espaciado es compacto", () => {
    const { container } = render(<Hero subtitulo="Una frase cálida" />);
    const p = container.querySelector("p")!;
    expect(p.className).toContain("italic");
    expect(p.className).toContain("font-serif");
    expect(p.className).toContain("text-stone-600");
    const section = container.querySelector("section")!;
    for (const c of ["pt-16", "pb-6", "sm:pt-20", "sm:pb-8"]) expect(section.className).toContain(c);
    expect(section.className).not.toContain("min-h-screen");
  });
});
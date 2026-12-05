import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import fc from "fast-check";
import type { Recuerdo } from "@/lib/sanity/types";
import { Galeria } from "./galeria";
import { buildViewModels } from "./build-view-models";

afterEach(cleanup);

// jsdom lacks IntersectionObserver, which framer-motion's whileInView needs.
class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);

const word = fc.stringMatching(/^[A-Za-z0-9]{3,12}$/);

const recuerdoArb = (id: string): fc.Arbitrary<Recuerdo> =>
  fc.record({
    _id: fc.constant(id),
    titulo: fc.option(word, { nil: undefined }),
    imagen: fc.record({
      asset: fc
        .stringMatching(/^[a-f0-9]{40}$/)
        .map((h) => ({ _ref: `image-${h}-800x600-jpg` })),
      alt: word,
    }),
    mensaje: fc.constant([
      {
        _type: "block",
        _key: "k1",
        style: "normal",
        markDefs: [],
        children: [{ _type: "span", _key: "s1", text: `mensaje-${id}#`, marks: [] }],
      },
    ]),
    fecha: fc.option(
      fc
        .date({ min: new Date("2000-01-01"), max: new Date("2040-12-31"), noInvalidDate: true })
        .map((d) => d.toISOString().slice(0, 10)),
      { nil: undefined },
    ),
    orden: fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }),
  });

const recuerdosArb = fc
  .uniqueArray(fc.stringMatching(/^[a-z0-9]{6,10}$/), { minLength: 1, maxLength: 8 })
  .chain((ids) => fc.tuple(...ids.map(recuerdoArb)));

/**
 * Feature: birthday-photo-blog, Property 11: Opening a card's modal shows that exact Recuerdo's data
 * **Validates: Requirements 7.1**
 */
describe("Property 11: modal shows the activated Recuerdo's data", () => {
  it("opens a modal whose content matches only the clicked Recuerdo", () => {
    fc.assert(
      fc.property(recuerdosArb, fc.nat(), (recuerdos, pick) => {
        const { container, unmount } = render(<Galeria recuerdos={recuerdos} />);
        try {
          const vms = buildViewModels(recuerdos);
          const target = vms[pick % vms.length];

          const card = container.querySelector<HTMLButtonElement>(
            `button[data-recuerdo-id="${target.id}"]`,
          );
          expect(card).not.toBeNull();
          fireEvent.click(card!);

          const dialog = within(document.body).getByRole("dialog");
          const img = dialog.querySelector("img")!;
          expect(img.getAttribute("alt")).toBe(target.alt);
          expect(decodeURIComponent(img.getAttribute("src") ?? "")).toContain(
            target.imageUrl!.split("?")[0],
          );

          // El "#" final evita que un id sea prefijo de otro (p. ej. "abc123" y "abc1234").
          expect(dialog.textContent).toContain(`mensaje-${target.id}#`);
          for (const other of vms) {
            if (other.id !== target.id) {
              expect(dialog.textContent).not.toContain(`mensaje-${other.id}#`);
            }
          }

          const h2 = dialog.querySelector("h2");
          if (target.titulo) expect(h2?.textContent).toBe(target.titulo);
          else expect(h2).toBeNull();

          if (target.fechaFormateada) {
            expect(dialog.textContent).toContain(target.fechaFormateada);
          }
        } finally {
          unmount();
          cleanup();
        }
      }),
      { numRuns: 100 },
    );
  }, 60_000);
});

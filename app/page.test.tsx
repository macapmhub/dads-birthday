import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";

const fetchMock = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({ cacheTag: vi.fn(), cacheLife: vi.fn() }));
vi.mock("@/lib/sanity/client", () => ({ client: { fetch: fetchMock } }));
vi.mock("@/components/reproductor/reproductor-provider", () => ({
  useReproductor: () => ({ startFromWelcome: vi.fn() }),
}));

import Home from "./page";

const root = path.resolve(__dirname, "..");

const config = {
  tituloPrincipal: "Feliz cumpleaños, mi amor",
  subtitulo: "Un año más contigo",
  textoPantallaBienvenida: "Abre tu regalo",
  tituloSeccionInferior: "Te quiero",
};

const recuerdos = [
  {
    _id: "r1",
    titulo: "Primer viaje",
    imagen: { asset: { _ref: "image-abc123-800x600-jpg" }, alt: "Playa al atardecer" },
    mensaje: [],
    fecha: "2024-05-01",
    orden: 1,
  },
];

async function renderHome() {
  const ui = await Home();
  return render(ui);
}

// Validates: Requirements 9.13, 10.6, 14.1
describe("app/page.tsx integration", () => {
  beforeEach(() => {
    // jsdom lacks IntersectionObserver, which framer-motion's whileInView needs.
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
    fetchMock.mockReset();
    localStorage.clear();
  });
  afterEach(() => cleanup());

  it("renders content from mocked Sanity data", async () => {
    fetchMock.mockImplementation(async (query: string) =>
      /recuerdo/.test(query) && !/configuracionPagina/.test(query) ? recuerdos : config,
    );
    await renderHome();

    expect(screen.getByText("Feliz cumpleaños, mi amor")).toBeTruthy();
    expect(screen.getByText("Un año más contigo")).toBeTruthy();
    expect(screen.getByText("Abre tu regalo")).toBeTruthy();
    expect(screen.getByAltText("Playa al atardecer")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("renders a fallback page without throwing when every fetch fails", async () => {
    fetchMock.mockRejectedValue(new Error("network down"));
    const { container } = await renderHome();

    // Sin datos de Sanity se muestra la maqueta de ejemplo y el shell de la pagina sigue renderizando.
    expect(screen.getByText("Entrar a la galería")).toBeTruthy();
    expect(container.querySelector("main")).not.toBeNull();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("renders a fallback page when Sanity returns null/empty results", async () => {
    fetchMock.mockResolvedValue(null);
    const { container } = await renderHome();
    expect(container.querySelector("main")).not.toBeNull();
    expect(screen.getByText("Entrar a la galería")).toBeTruthy();
  });
});

// Collect "use client" files and everything they transitively import locally.
function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (["node_modules", ".next", ".history", ".kiro", ".git"].includes(name)) continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(full);
  }
  return out;
}

function resolveImport(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = path.join(root, spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(from), spec);
  else return null;
  for (const c of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx")]) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
}

function clientGraph(): string[] {
  const all = walk(root);
  const queue = all.filter((f) => /^\s*(['"])use client\1/.test(readFileSync(f, "utf8")));
  const seen = new Set<string>();
  while (queue.length) {
    const f = queue.pop()!;
    if (seen.has(f)) continue;
    seen.add(f);
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
      const r = resolveImport(f, m[1]);
      if (r) queue.push(r);
    }
  }
  return [...seen];
}

describe("no secrets in client-side code", () => {
  const SECRETS = ["SANITY_API_READ_TOKEN", "SANITY_WEBHOOK_SECRET"];

  it("client components and their local imports never reference server secrets", () => {
    const files = clientGraph();
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      for (const s of SECRETS) {
        expect(src.includes(s), `${path.relative(root, f)} references ${s}`).toBe(false);
      }
      expect(src).not.toMatch(/lib[\\/]sanity[\\/]client['"]/);
      expect(src).not.toMatch(/lib[\\/]webhook['"]/);
    }
  });

  it("secrets are never exposed through NEXT_PUBLIC_ variables or next.config env", () => {
    for (const f of walk(root)) {
      const src = readFileSync(f, "utf8");
      for (const s of SECRETS) {
        expect(src).not.toContain(`NEXT_PUBLIC_${s}`);
      }
    }
    const cfg = readFileSync(path.join(root, "next.config.ts"), "utf8");
    for (const s of SECRETS) expect(cfg).not.toContain(s);
  });

  it("secrets are only read from server-side modules", () => {
    const users = walk(root)
      .filter((f) => SECRETS.some((s) => readFileSync(f, "utf8").includes(s)))
      .map((f) => path.relative(root, f).replace(/\\/g, "/"));
    const client = new Set(clientGraph().map((f) => path.relative(root, f).replace(/\\/g, "/")));
    for (const u of users) expect(client.has(u)).toBe(false);
  });
});

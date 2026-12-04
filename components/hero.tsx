export const HERO_FALLBACK_TITLE = "¡Feliz Cumpleaños Papá!";

export interface HeroProps {
  tituloPrincipal?: string | null;
  subtitulo?: string | null;
}

export function Hero({ tituloPrincipal, subtitulo }: HeroProps) {
  const titulo = tituloPrincipal?.trim() ? tituloPrincipal : HERO_FALLBACK_TITLE;
  const sub = subtitulo?.trim() ? subtitulo : null;

  return (
    <section className="flex w-full flex-col items-center px-4 py-12 text-center md:py-20">
      <h1 className="font-hand mx-auto max-w-full text-balance break-words text-5xl leading-tight text-accent sm:text-6xl md:max-w-3xl md:text-8xl">
        {titulo}
      </h1>
      {sub ? (
        <p className="font-read mx-auto mt-4 max-w-full text-balance break-words text-lg text-ink-soft md:max-w-2xl md:text-xl">
          {sub}
        </p>
      ) : null}
    </section>
  );
}

export default Hero;

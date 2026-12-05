import { Heart } from "lucide-react";

export const HERO_FALLBACK_TITLE = "¡Feliz Cumpleaños Papá!";

export interface HeroProps {
  tituloPrincipal?: string | null;
  subtitulo?: string | null;
}

export function Hero({ tituloPrincipal, subtitulo }: HeroProps) {
  const titulo = tituloPrincipal?.trim() ? tituloPrincipal : HERO_FALLBACK_TITLE;
  const sub = subtitulo?.trim() ? subtitulo : null;

  return (
    <section className="flex w-full flex-col items-center px-4 pb-6 pt-16 text-center sm:pb-8 sm:pt-20">
      <h1 className="font-display mx-auto max-w-full text-balance break-words text-3xl leading-tight text-ink sm:text-5xl md:max-w-3xl md:text-6xl">
        {titulo}
      </h1>
      {sub ? (
        <p className="mx-auto mt-3 max-w-full text-balance break-words font-serif text-base italic text-stone-600 sm:mt-4 sm:text-lg md:max-w-2xl md:text-xl">
          {sub}
        </p>
      ) : null}
      {/* Linea divisoria delicada */}
      <div aria-hidden="true" className="mt-5 flex items-center gap-3 text-accent/70 sm:mt-6">
        <span className="h-px w-16 bg-amber-900/20 sm:w-28" />
        <Heart className="h-4 w-4" />
        <span className="h-px w-16 bg-amber-900/20 sm:w-28" />
      </div>
    </section>
  );
}

export default Hero;
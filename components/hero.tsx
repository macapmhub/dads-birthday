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
    <section className="flex w-full flex-col items-center px-4 pb-4 pt-12 text-center sm:pb-6 sm:pt-14">
      <h1 className="font-display mx-auto max-w-full text-balance break-words text-3xl leading-tight text-[#F7F2E8] drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] sm:text-5xl md:max-w-3xl md:text-6xl">
        {titulo}
      </h1>
      {/* Linea divisoria ornamental en bronce */}
      <div aria-hidden="true" className="mt-5 flex items-center gap-3 text-[#B08D57] sm:mt-6">
        <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#B08D57] sm:w-28" />
        <Heart className="h-4 w-4" />
        <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#B08D57] sm:w-28" />
      </div>
      {sub ? (
        <p className="font-display mx-auto mt-5 max-w-full text-balance break-words text-base italic text-[#E6D7C3] sm:mt-6 sm:text-lg md:max-w-2xl md:text-xl">
          {sub}
        </p>
      ) : null}
    </section>
  );
}

export default Hero;
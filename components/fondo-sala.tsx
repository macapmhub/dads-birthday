/**
 * Capa de fondo fija detras de todo el contenido (Server Component).
 * - Sin `fondo`: imagen por defecto public/images/fondo-museo-default.jpg (.pared-museo-burdeos).
 * - Con `fondo` (valor CSS `url("...")` de la imagen subida en Sanity): esa imagen.
 * En los dos casos va a pantalla completa (cover), fija, con un velo oscuro para el contraste.
 * `h-lvh` fija el alto al viewport grande para que no "salte" al mostrarse u ocultarse la barra
 * del navegador en iOS/Android.
 */
export function FondoSala({ fondo }: { fondo?: string | null }) {
  const personalizado = Boolean(fondo)
  return (
    <div
      aria-hidden="true"
      data-fondo-sala={personalizado ? 'imagen' : 'default'}
      className={`pointer-events-none fixed inset-0 -z-10 h-lvh bg-cover bg-center bg-no-repeat ${
        personalizado ? '' : 'pared-museo-burdeos'
      }`}
      style={personalizado ? { backgroundImage: fondo as string } : undefined}
    >
      {/* Velo oscuro para que el texto claro siga legible. */}
      <div className={`absolute inset-0 ${personalizado ? 'bg-[#1B0A0D]/35' : 'bg-black/15'}`} />
    </div>
  )
}

export default FondoSala

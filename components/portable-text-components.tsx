import type { PortableTextComponents } from '@portabletext/react'

/** Estilos compartidos para los textos de Sanity (modal y carta final). */
export const portableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p>{children}</p>,
    h2: ({ children }) => <h3 className="font-display pt-2 text-2xl text-ink">{children}</h3>,
    h3: ({ children }) => <h4 className="font-display pt-1 text-xl text-ink">{children}</h4>,
    h4: ({ children }) => <h5 className="font-display text-lg text-ink">{children}</h5>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-accent/50 pl-4 text-ink-soft italic">
        {children}
      </blockquote>
    ),
  },
}
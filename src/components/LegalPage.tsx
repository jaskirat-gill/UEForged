import React from 'react'

/** Layout for the privacy policy and terms of sale. */
export function LegalPage({
  title,
  updated,
  draft,
  children,
}: {
  title: string
  updated: string
  /** Shows a banner while the text is awaiting review. */
  draft?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="pt-20 min-h-screen">
      <article className="max-w-3xl mx-auto px-6 py-16 md:py-24">
        {draft && (
          <p className="mb-10 border border-gold/60 bg-surface px-4 py-3 font-body text-sm text-gold">
            Draft for review. Bracketed items still need to be filled in.
          </p>
        )}
        <p className="font-body text-xs uppercase tracking-[0.4em] text-gold">UEForged</p>
        <h1 className="mt-3 font-display text-5xl md:text-6xl tracking-widest text-text uppercase">{title}</h1>
        <p className="mt-3 font-body text-sm text-text-muted">Last updated {updated}</p>
        <div
          className="mt-12 space-y-10 font-body text-text-muted leading-relaxed
            [&_h2]:font-display [&_h2]:text-2xl [&_h2]:tracking-wider [&_h2]:text-text [&_h2]:uppercase [&_h2]:mb-3
            [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mt-1.5 [&_strong]:text-text
            [&_a]:text-gold [&_a:hover]:text-gold-highlight"
        >
          {children}
        </div>
      </article>
    </div>
  )
}

/** A value still to be filled in before the page is final. */
export function Placeholder({ children }: { children: React.ReactNode }) {
  return <span className="text-gold">[{children}]</span>
}

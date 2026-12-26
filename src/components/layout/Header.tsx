'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { CurrencySwitch } from '@/components/currency/CurrencyProvider'

const navLinks = [
  { href: '/catalog', label: 'Catalog' },
  { href: '/wheels', label: 'Wheels' },
  { href: '/builds', label: 'Builds' },
  { href: '/order', label: 'Order' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // The phone menu sits outside <header>: the header's backdrop-blur would otherwise
  // trap the fixed overlay inside the 80px bar once the page is scrolled.
  return (
    <>
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'bg-bg/90 backdrop-blur-md border-b border-border' : 'bg-transparent'
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Link
          href="/"
          className="font-display text-2xl tracking-[0.2em] text-text no-underline"
          aria-label="UEForged Home"
        >
          <span className="text-gold">UE</span> FORGED
          <span className="block h-px w-12 bg-gold mt-0.5" />
        </Link>

        <nav className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-body text-sm uppercase tracking-wider text-text-muted hover:text-gold transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <CurrencySwitch id="currency-desktop" />
          <ButtonLink href="/quote" variant="primary">
            Get a Quote
          </ButtonLink>
          <span className="hidden lg:inline-flex">
            <ButtonLink href="/order" variant="outline">
              Start an Order
            </ButtonLink>
          </span>
        </div>

        <div className="md:hidden flex items-center gap-3">
        <CurrencySwitch id="currency-mobile" />
        <button
          type="button"
          className="md:hidden flex flex-col gap-1.5 w-8 h-8 justify-center items-center text-gold"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <span className="block w-6 h-px bg-current" />
          <span className="block w-6 h-px bg-current" />
          <span className="block w-6 h-px bg-current" />
        </button>
        </div>
      </div>

    </header>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-bg md:hidden"
          >
            <div className="flex flex-col items-center justify-center min-h-screen gap-12 px-6">
              <button
                type="button"
                className="absolute top-6 right-6 text-gold w-8 h-8 flex items-center justify-center"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <span className="text-2xl">&times;</span>
              </button>
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                >
                  <Link
                    href={link.href}
                    className="font-display text-3xl tracking-widest text-text hover:text-gold"
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col items-center gap-4"
              >
                <ButtonLink href="/quote" variant="primary" className="text-lg px-10 py-4">
                  Get a Quote
                </ButtonLink>
                <ButtonLink href="/order" variant="outline" className="text-lg px-10 py-4">
                  Start an Order
                </ButtonLink>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

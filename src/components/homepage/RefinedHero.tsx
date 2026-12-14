/**
 * Hatsi360 — the homepage hero.
 *
 * The opening screen is a photograph of an open grain market at sunrise —
 * sacks of rice, maize, chillies and groundnuts in the foreground, a loaded
 * lorry and a covered shed beyond the field. The photograph runs full-bleed
 * behind the whole hero, and a deep forest-green treatment carries the
 * composition in two layers:
 *
 *  - **Left** — the brand story: an uppercase eyebrow, the headline, the
 *    supporting line and the two calls to action, on a scrim strong enough
 *    that the type never depends on which part of the picture sits behind it.
 *  - **Right** — the intelligence panel (`HeroIntelligencePanel`), a glass
 *    readout of the same record the rest of the page renders: coverage
 *    counts and the newest verified observation. It floats over the
 *    photograph rather than covering it.
 *
 * A slim status bar along the bottom edge keeps the record line — what the
 * dataset holds and when it was last written — exactly where the old tape
 * carried it.
 *
 * The photograph drifts more slowly than the page as the visitor scrolls,
 * through `ParallaxBackdrop`, which is transform-only, capped by the image's
 * own overhang, and still whenever the reader has asked for reduced motion.
 * The entrance stagger is CSS only (`hero-rise` + `motion-safe:`), so it
 * costs no script and disappears entirely under reduced motion.
 */

import Link from 'next/link';
import { formatDate } from '@/lib/money';
import { getPageImage } from '@/lib/images/registry';
import { ParallaxBackdrop } from './ParallaxBackdrop';
import {
  HeroIntelligencePanel,
  type HeroLatestObservation,
  type HeroStats,
} from './HeroIntelligencePanel';

export interface RefinedHeroProps {
  /** e.g. "259 published observations · 18 commodities · 11 markets". */
  coverageLine: string;
  latestObservedAt: string | null;
  /** Genuine coverage counts for the intelligence panel. */
  stats: HeroStats;
  /** The newest published observation, or null before anything is published. */
  latestObservation: HeroLatestObservation | null;
}

/** Entrance timing: one base class, one delay, no JavaScript. */
const RISE =
  'motion-safe:animate-[hero-rise_0.6s_var(--ease-terminal)_both]';

export function RefinedHero({
  coverageLine,
  latestObservedAt,
  stats,
  latestObservation,
}: RefinedHeroProps) {
  const photo = getPageImage('home.hero');

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate -mt-16 flex min-h-[600px] flex-col overflow-hidden bg-brand-950 text-white lg:-mt-[72px] lg:min-h-[680px]"
    >
      {/*
        The photograph, edge to edge on every screen. It is decorative — the
        section is announced by its heading — so it carries `aria-hidden`
        inside the parallax component.
      */}
      <ParallaxBackdrop asset={photo} strength={56} className="absolute inset-0" />

      {/*
        The treatment, in three passes: a light global tint so no corner of
        the picture reads as raw daylight; a vertical scrim on phones where
        the copy sits over the middle of the frame; a horizontal scrim from
        `lg` that puts the weight on the left for the headline and leaves the
        right side of the photograph visible behind the panel. The inset
        shadow is the vignette.
      */}
      <div aria-hidden="true" className="absolute inset-0 bg-brand-950/25" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-brand-950/95 via-brand-950/85 to-brand-950/95 lg:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-gradient-to-r from-brand-950/95 via-brand-950/80 to-brand-950/25 lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 shadow-[inset_0_0_160px_rgba(7,26,18,0.9)]"
      />
      {/*
        A soft ceiling under the floating navigation, so white nav type keeps
        its contrast where the photograph is brightest — the sunset on the
        right — without flattening the picture.
      */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-brand-950/70 to-transparent"
      />

      <div className="container-page relative flex flex-1 flex-col justify-center pb-12 pt-24 sm:pt-28 lg:pb-16 lg:pt-32">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_25rem]">
          {/* ─── Left: brand story and primary action ─── */}
          <div className="max-w-[42rem]">
            <p
              className={`flex items-center gap-3 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-harvest-300 ${RISE}`}
            >
              <span aria-hidden="true" className="inline-block h-px w-8 bg-harvest-500" />
              Agricultural Market Intelligence
            </p>

            <h1
              id="hero-title"
              className={`mt-5 text-balance font-display text-[2.25rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-white sm:text-[2.75rem] lg:text-[3.25rem] xl:text-[3.5rem] ${RISE} motion-safe:[animation-delay:90ms]`}
            >
              <span className="block">Know the Market.</span>
              <span className="block text-harvest-400">Move with Intelligence.</span>
            </h1>

            <p
              className={`mt-5 max-w-[34rem] text-[0.9375rem] leading-relaxed text-brand-100 sm:text-[1.0625rem] ${RISE} motion-safe:[animation-delay:180ms]`}
            >
              Real market observations. Reliable commodity intelligence. Better decisions
              across Nigeria&rsquo;s agricultural value chain.
            </p>

            <div
              className={`mt-8 flex flex-col gap-3 sm:flex-row sm:items-center ${RISE} motion-safe:[animation-delay:270ms]`}
            >
              <Link
                href="/prices"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-harvest-500 px-6 py-3.5 font-display text-sm font-bold text-brand-950 transition-colors hover:bg-harvest-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-harvest-300 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950"
              >
                Explore Market Prices
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/5 px-6 py-3.5 font-display text-sm font-bold text-white backdrop-blur-sm transition-colors hover:border-white/50 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950"
              >
                Discover Hatsi360
              </Link>
            </div>

            <p
              className={`mt-6 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-brand-100/65 ${RISE} motion-safe:[animation-delay:340ms]`}
            >
              Field-recorded
              <span aria-hidden="true" className="mx-2 text-harvest-400/80">
                ·
              </span>
              Verified before publication
              <span aria-hidden="true" className="mx-2 text-harvest-400/80">
                ·
              </span>
              Prices never invented
            </p>
          </div>

          {/* ─── Right: the intelligence panel ─── */}
          <HeroIntelligencePanel
            stats={stats}
            latest={latestObservation}
            className={`${RISE} motion-safe:[animation-delay:200ms] lg:justify-self-end`}
          />
        </div>
      </div>

      {/* ─── The tape: what the record holds, along the bottom edge ─── */}
      <div className="relative border-t border-white/10 bg-brand-950/70 backdrop-blur-sm">
        <div className="container-page flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.6875rem] text-white/65">
            <span className="uppercase tracking-[0.14em] text-harvest-400">Record status</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{coverageLine}</span>
            {latestObservedAt ? (
              <>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span>Last recorded {formatDate(latestObservedAt)}</span>
              </>
            ) : null}
          </p>

          <span className="hidden font-mono text-[0.625rem] text-white/45 sm:inline">
            Image: Hatsi360
          </span>
        </div>
      </div>
    </section>
  );
}

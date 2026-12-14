import Link from 'next/link';
import { formatDate, formatMoney, formatNumber } from '@/lib/money';

/**
 * The market-intelligence panel that sits on the right of the homepage hero.
 *
 * It is deliberately shaped like a small terminal readout: a glass surface
 * over the photograph, a coverage block of four counts, and the newest
 * verified observation with its market, price type and collection date.
 *
 * Every figure here comes from the homepage's own data loader — the same
 * record the rest of the page renders — so the panel can never show a number
 * the platform does not hold. When nothing has been published yet the counts
 * read zero and the observation block switches to plain descriptive copy
 * rather than a placeholder price.
 */

export interface HeroStats {
  /** Total published observations in the record. */
  publishedCount: number;
  /** Commodities registered in the catalogue. */
  commodityCount: number;
  /** Markets in the register. */
  marketCount: number;
  /** Markets with observations in the current record. */
  reportingMarketCount: number;
}

/** The newest published observation, reduced to what the panel shows. */
export interface HeroLatestObservation {
  commodityName: string;
  marketName: string | null;
  amount: number | null;
  currencyCode: string;
  unitLabel: string | null;
  priceTypeLabel: string | null;
  observedAt: string;
}

export interface HeroIntelligencePanelProps {
  stats: HeroStats;
  latest: HeroLatestObservation | null;
  /** Entrance animation classes applied by the hero. */
  className?: string;
}

const TILES: { key: keyof HeroStats; label: string }[] = [
  { key: 'publishedCount', label: 'Published observations' },
  { key: 'commodityCount', label: 'Commodities tracked' },
  { key: 'marketCount', label: 'Markets covered' },
  { key: 'reportingMarketCount', label: 'Markets reporting' },
];

export function HeroIntelligencePanel({
  stats,
  latest,
  className = '',
}: HeroIntelligencePanelProps) {
  return (
    <aside
      aria-label="Market intelligence overview"
      className={`rounded-xl border border-white/15 bg-brand-950/75 p-5 shadow-[0_24px_48px_-24px_rgba(7,26,18,0.85)] backdrop-blur-md sm:p-6 ${className}`}
    >
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
        <p className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.16em] text-brand-100">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-harvest-400" />
          Market Intelligence
        </p>
        <span className="shrink-0 rounded-full border border-harvest-400/40 px-2.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-harvest-300">
          Verified record
        </span>
      </div>

      {/* ─── Coverage: four counts, all from the homepage record ─── */}
      <dl className="grid grid-cols-2 gap-x-5 gap-y-4 pt-4">
        {TILES.map((tile) => (
          <div key={tile.key}>
            <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-brand-100/60">
              {tile.label}
            </dt>
            <dd className="mt-1.5 font-display text-[1.625rem] font-bold leading-none tabular-nums text-white">
              {formatNumber(stats[tile.key])}
            </dd>
          </div>
        ))}
      </dl>

      {/* ─── Latest verified observation ─── */}
      <div className="mt-4 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-brand-100/60">
            Latest verified observation
          </p>
          {latest ? (
            <time
              dateTime={latest.observedAt}
              className="shrink-0 font-mono text-[0.625rem] text-harvest-300"
            >
              {formatDate(latest.observedAt)}
            </time>
          ) : null}
        </div>

        {latest ? (
          <div className="mt-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="min-w-0 truncate text-sm font-semibold text-white">
                {latest.commodityName}
              </p>
              <p className="shrink-0 font-display text-sm font-bold tabular-nums text-harvest-300">
                {formatMoney(latest.amount, { currency: latest.currencyCode })}
                {latest.unitLabel ? (
                  <span className="ml-1 text-[0.65rem] font-normal text-brand-100/70">
                    {latest.unitLabel}
                  </span>
                ) : null}
              </p>
            </div>
            <p className="mt-1 truncate text-xs text-brand-100/70">
              {latest.marketName ?? 'Market'}
              {latest.priceTypeLabel ? ` · ${latest.priceTypeLabel}` : ''}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-xs leading-relaxed text-brand-100/70">
            No price observation has been published yet. A figure appears here only after a
            field record has been collected and verified.
          </p>
        )}
      </div>

      {/* ─── Provenance and the way into the record ─── */}
      <div className="mt-4 border-t border-white/10 pt-3.5">
        <p className="text-[0.6875rem] leading-relaxed text-brand-100/60">
          Every figure carries the market it came from and the date it was collected.
        </p>
        <Link
          href="/prices"
          className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-white underline decoration-harvest-400/70 underline-offset-4 transition-colors hover:decoration-harvest-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-harvest-400 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950"
        >
          Open the price directory
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </aside>
  );
}

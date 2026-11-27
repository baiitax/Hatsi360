import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { BRAND } from '@/lib/brand';
import { getDataSource } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getMarketMovements, getCommoditySeriesOptions } from '@/lib/trade/queries';
import { getCommodityIntelligenceOverview, getCommodityFundamentals } from '@/lib/intelligence/commodity-intelligence';
import { PRICE_RANGES } from '@/components/data/CommodityPriceView';
import { PageContainer, PageHeader, SectionHeader } from '@/components/terminal/TerminalShell';
import { MarketOverviewCard } from '@/components/market/MarketOverview';
import { PriceMovementIndicator } from '@/components/market/PriceDisplay';
import { VerificationBadge } from '@/components/ui/data-display';
import { EmptyStatePanel, PanelSkeleton } from '@/components/feedback/TerminalFeedback';
import { BreadcrumbJsonLd, DatasetJsonLd } from '@/components/marketing/StructuredData';
import { IconArrowRight, IconCharts, IconTable } from '@/components/ui/icons';
import { IntelligenceOverviewPanel, FundamentalSignalsPanel } from '@/components/intelligence/IntelligencePanels';
import { formatMoney } from '@/lib/money';
import type { PriceObservation } from '@/types/domain';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const source = await getDataSource();
  const commodity = await source.getCommodityBySlug(slug);
  // This route renders per request because it reads `searchParams`, and a
  // streamed response has already sent its headers, so `notFound()` cannot
  // turn the status into 404. The body still renders the not-found UI; the
  // metadata makes sure a crawler does not index the miss.
  if (!commodity) return { title: 'Commodity not found', robots: { index: false, follow: true } };

  return {
    title: `${commodity.name} Prices & Market Intelligence | Hatsi360 Markets`,
    description:
      commodity.description ??
      `Explore ${commodity.name} prices, available market observations, historical trends and related agricultural intelligence on Hatsi360 Markets.`,
    alternates: { canonical: `/commodities/${commodity.slug}` },
    openGraph: {
      type: 'website',
      siteName: 'Hatsi360 Markets',
      locale: BRAND.locale,
      title: `${commodity.name} Prices & Market Intelligence | Hatsi360 Markets`,
      description:
        commodity.description ??
        `Explore ${commodity.name} prices, available market observations, historical trends and related agricultural intelligence on Hatsi360 Markets.`,
      url: `/commodities/${commodity.slug}`,
      images: [
        {
          url: '/brand/hatsi360-social-preview.png',
          width: 1200,
          height: 630,
          alt: `${commodity.name} — agricultural commodity intelligence on Hatsi360 Markets.`,
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${commodity.name} Prices & Market Intelligence | Hatsi360 Markets`,
      description:
        commodity.description ??
        `Explore ${commodity.name} prices, market observations and agricultural intelligence on Hatsi360 Markets.`,
      images: ['/brand/hatsi360-social-preview.png'],
    },
  };
}

export default async function CommodityProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ range?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const source = await getDataSource();

  const commodity = await source.getCommodityBySlug(slug);
  if (!commodity) notFound();

  // The range is preserved from the previous shared URL so an existing link
  // still lands on the window it asked for. It scopes the per-market summary.
  const rangeKey = query.range ?? 'all';
  const range = PRICE_RANGES.find((r) => r.key === rangeKey) ?? PRICE_RANGES[PRICE_RANGES.length - 1]!;

  const observations = await source.listObservationsForAnalysis({
    commodityId: commodity.id,
  });

  const windowed = applyRange(observations, range.days);

  const [seriesOptions, movements, intelligence, fundamentals] = isSupabaseConfigured()
    ? await Promise.all([
        getCommoditySeriesOptions(commodity.id),
        getMarketMovements(200),
        getCommodityIntelligenceOverview(commodity.slug),
        getCommodityFundamentals(commodity.id, 10),
      ])
    : [[], [], null, []];

  const movement = movements.find((m) => m.commodityId === commodity.id) ?? null;

  const byMarket = groupByMarket(windowed);
  const units = uniqueStrings(windowed.map((o) => o.unitCode ?? o.unitName));
  const grades = uniqueStrings(windowed.map((o) => o.gradeName));
  const priceTypes = uniqueStrings(windowed.map((o) => o.priceType.replace(/_/g, ' ')));

  // The range is anchored to the newest observation, so the caption can say so.
  const windowAnchor = range.days === null ? null : newestCollectedAt(observations);

  const latest = [...observations].sort((a, b) => b.collectedAt.localeCompare(a.collectedAt))[0];

  // Sibling records for the cross-links at the foot of the page: the other
  // commodities in the same category, then the best-covered commodities
  // overall, so a reader who lands on a series with no observations is never
  // at a dead end.
  const [allCommodities, categories] = await Promise.all([
    source.listCommodities(),
    source.listCategories(),
  ]);

  const category = categories.find((entry) => entry.slug === commodity.categorySlug) ?? null;

  const siblings = allCommodities
    .filter((entry) => entry.id !== commodity.id && entry.categorySlug === commodity.categorySlug)
    .sort((a, b) => (b.observationCount ?? 0) - (a.observationCount ?? 0));

  const related = [
    ...siblings,
    ...allCommodities
      .filter((entry) => entry.id !== commodity.id && entry.categorySlug !== commodity.categorySlug)
      .sort((a, b) => (b.observationCount ?? 0) - (a.observationCount ?? 0)),
  ].slice(0, 6);

  return (
    <PageContainer>
      <PageHeader
        title={commodity.name}
        description={
          commodity.description ??
          `A tracked commodity in the Hatsi360 Markets catalogue. ${commodity.marketCount ?? 0} market${
            (commodity.marketCount ?? 0) === 1 ? '' : 's'
          } have published a price for it.`
        }
        actions={
          <>
            <Link href={`/prices/${commodity.slug}`} className="terminal-action">
              <IconTable className="size-3.5" />
              Price history
            </Link>
            <Link href={`/charts?commodity=${commodity.slug}`} className="terminal-action">
              <IconCharts className="size-3.5" />
              Chart it
            </Link>
          </>
        }
      />

      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Commodities', url: '/commodities' },
          { name: commodity.name },
        ]}
      />
      {observations.length > 0 ? (
        <DatasetJsonLd
          name={`${commodity.name} price observations`}
          description={
            commodity.description ??
            `Published ${commodity.name} prices with market, unit, grade and collection time for each observation.`
          }
          url={`/commodities/${commodity.slug}`}
          keywords={[commodity.name, ...(commodity.synonyms ?? []), 'Nigeria', 'agricultural prices']}
          temporalCoverage={
            observations.length > 0
              ? `${newestCollectedAt(observations)?.slice(0, 10)}/${latest?.collectedAt.slice(0, 10)}`
              : undefined
          }
        />
      ) : null}

      {/* ------------------------------------------------------- the record -- */}
      {observations.length === 0 ? (
        <EmptyStatePanel
          kind="no-observations"
          action={{ label: 'See collection coverage', href: '/coverage' }}
        />
      ) : (
        <>
          <section aria-label="The published record">
            <dl className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
              <MarketOverviewCard
                label="Observations"
                value={String(observations.length)}
                detail={`published, across ${byMarket.length} market${byMarket.length === 1 ? '' : 's'}`}
              />
              <MarketOverviewCard
                label="Reporting markets"
                value={String(byMarket.length)}
                detail="markets with at least one published price"
              />
              <MarketOverviewCard
                label="Units quoted"
                value={units.length === 0 ? null : String(units.length)}
                detail={units.length === 0 ? 'No unit recorded' : units.slice(0, 3).join(', ')}
                unavailableReason={units.length === 0 ? 'No unit is recorded on any published observation.' : undefined}
              />
              <MarketOverviewCard
                label="Grades recorded"
                value={grades.length === 0 ? null : String(grades.length)}
                detail={grades.length === 0 ? 'No grade recorded' : grades.slice(0, 3).join(', ')}
                unavailableReason={grades.length === 0 ? 'No grade is recorded on any published observation.' : undefined}
              />
            </dl>
          </section>

          {/* ─── Intelligence Overview ─── */}
          <IntelligenceOverviewPanel
            intelligence={intelligence}
            commoditySlug={commodity.slug}
            commodityName={commodity.name}
          />

          {/* ─── Fundamental Signals ─── */}
          <FundamentalSignalsPanel
            signals={fundamentals}
            commodityName={commodity.name}
          />

          {/* ------------------------------------------------------ movement -- */}
          {movement ? (
            <section aria-label="Movement">
              <SectionHeader title="Movement between comparable observations" />
              <div className="terminal-panel p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="figure-label">Latest against previous, same series</p>
                    <p className="mt-1 text-[0.8125rem] leading-relaxed text-terminal-text-secondary">
                      A change is only calculated where both observations share a series
                      key — the same price type, grade, unit and currency. Otherwise the
                      difference would be between two different things.
                    </p>
                  </div>
                  <PriceMovementIndicator
                    change={movement.change}
                    changePercent={movement.changePercent}
                    currencyCode={movement.currencyCode}
                    size="md"
                  />
                </div>
                <p className="mt-3 border-t border-terminal-border pt-3 text-[0.6875rem] leading-relaxed text-terminal-text-muted">
                  A movement is a direction between two observations, not a recommendation,
                  and not a trend. {movement.observationCount} observation
                  {movement.observationCount === 1 ? '' : 's'} in the comparable series;
                  latest from {movement.marketName ?? 'an unnamed market'}.
                </p>
              </div>
            </section>
          ) : null}

          {/* ------------------------------------------------ series options -- */}
          {seriesOptions.length > 0 ? (
            <section aria-label="Comparable series">
              <SectionHeader
                title="Comparable series"
                count={seriesOptions.length}
                action={{ href: '/methodology', label: 'How comparability is decided' }}
              />
              <div className="terminal-panel overflow-x-auto">
                <table className="terminal-table">
                  <caption className="sr-only">
                    The comparable series published for {commodity.name}. A series is a
                    combination of price type, grade, unit and currency; only observations
                    inside one series can be compared with each other.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Series</th>
                      <th scope="col" className="text-right">Observations</th>
                      <th scope="col" className="text-right">Markets</th>
                    </tr>
                  </thead>
                  <tbody>
                    {seriesOptions.map((option) => (
                      <tr key={option.key}>
                        <td>
                          <span className="text-terminal-text">{option.label}</span>
                        </td>
                        <td className="num text-right">{option.observationCount}</td>
                        <td className="num text-right">{option.marketCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[0.6875rem] leading-relaxed text-terminal-text-muted">
                A price in one series is not comparable with a price in another. Choosing a
                series — rather than a market and a grade separately — is how incompatible
                comparisons are avoided.
              </p>
            </section>
          ) : null}

          {/* -------------------------------------------------- per-market -- */}
          <section aria-label="Reporting markets">
            <SectionHeader
              title="Reporting markets"
              count={byMarket.length}
              action={{ href: `/markets`, label: 'The market register' }}
            />
            {byMarket.length === 0 ? (
              <EmptyStatePanel kind="no-commodity-results" />
            ) : (
              <>
                <div className="terminal-panel overflow-x-auto">
                  <table className="terminal-table">
                    <caption className="sr-only">
                      The most recent published price for {commodity.name} in each reporting
                      market, over the selected range ({range.label}).
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Market</th>
                        <th scope="col">Price</th>
                        <th scope="col">Unit</th>
                        <th scope="col">Grade</th>
                        <th scope="col">Status</th>
                        <th scope="col">Observed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {byMarket.map((row) => (
                        <tr key={row.marketId}>
                          <th scope="row" className="font-medium text-terminal-text">
                            {row.marketName ?? `Market ${row.marketId}`}
                            {row.stateName ? (
                              <span className="ml-1 font-normal text-terminal-text-muted">
                                {row.stateName}
                              </span>
                            ) : null}
                          </th>
                          <td className="num">
                            {row.amount === null ? (
                              <span className="text-terminal-text-muted">Not observed</span>
                            ) : (
                              formatMoney(row.amount, { currency: row.currencyCode })
                            )}
                          </td>
                          <td>{row.unitCode ?? '—'}</td>
                          <td>{row.gradeName ?? '—'}</td>
                          <td>
                            <VerificationBadge
                              status={row.verificationStatus}
                              surface="terminal"
                            />
                          </td>
                          <td className="num text-terminal-text-secondary">
                            {new Date(row.collectedAt).toLocaleDateString('en-NG')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-[0.6875rem] leading-relaxed text-terminal-text-muted">
                  Every price is shown with its unit, because a price without a unit is not
                  a price. {windowed.length} observation
                  {windowed.length === 1 ? '' : 's'} fall inside the selected range
                  {priceTypes.length > 0 ? ` · price types recorded: ${priceTypes.join(', ')}` : ''}
                  {windowAnchor
                    ? ` · the window ends at the newest observation, ${new Date(windowAnchor).toLocaleDateString('en-NG')}`
                    : '.'}
                </p>
              </>
            )}
          </section>

          {/* ---------------------------------------------------- the range -- */}
          <nav aria-label="Time range" className="flex flex-wrap gap-1.5">
            {PRICE_RANGES.map((entry) => (
              <Link
                key={entry.key}
                href={`/commodities/${commodity.slug}?range=${entry.key}`}
                aria-current={entry.key === rangeKey ? 'page' : undefined}
                className="terminal-control"
              >
                {entry.label}
              </Link>
            ))}
          </nav>
        </>
      )}

      {/* ------------------------------------------------------- synonyms -- */}
      {commodity.synonyms && commodity.synonyms.length > 0 ? (
        <section aria-label="Also known as">
          <SectionHeader title="Also known as" />
          <p className="text-[0.8125rem] leading-relaxed text-terminal-text-secondary">
            {commodity.synonyms.join(' · ')}
          </p>
        </section>
      ) : null}

      {/* -------------------------------------------------- record detail -- */}
      <section aria-label="Record detail">
        <SectionHeader title="Record detail" action={{ href: '/methodology', label: 'The methodology' }} />
        <div className="terminal-panel p-4">
          <dl className="grid gap-x-6 gap-y-3 text-[0.8125rem] sm:grid-cols-2 xl:grid-cols-3">
            <div>
              <dt className="figure-label">Catalogue category</dt>
              <dd className="mt-0.5 text-terminal-text">
                {category ? (
                  <Link href="/commodities" className="hover:text-harvest-300">
                    {category.name}
                  </Link>
                ) : (
                  (commodity.categoryName ?? 'Not classified')
                )}
              </dd>
            </div>
            <div>
              <dt className="figure-label">Markets that have reported it</dt>
              <dd className="mt-0.5 num text-terminal-text">
                {commodity.marketCount ?? 0}
                <span className="ml-1 font-normal text-terminal-text-muted">
                  {`market${(commodity.marketCount ?? 0) === 1 ? '' : 's'} with a published price`}
                </span>
              </dd>
            </div>
            <div>
              <dt className="figure-label">Observations published</dt>
              <dd className="mt-0.5 num text-terminal-text">{observations.length}</dd>
            </div>
            <div>
              <dt className="figure-label">Latest collection</dt>
              <dd className="mt-0.5 text-terminal-text">
                {latest ? new Date(latest.collectedAt).toLocaleDateString('en-NG') : 'None published'}
              </dd>
            </div>
            <div>
              <dt className="figure-label">Freshness window</dt>
              <dd className="mt-0.5 text-terminal-text">
                {`${commodity.freshnessWindowHours ?? 72} hours`}
                <span className="ml-1 text-terminal-text-muted">(catalogue default)</span>
              </dd>
            </div>
            <div>
              <dt className="figure-label">Aliases recorded</dt>
              <dd className="mt-0.5 text-terminal-text">
                {commodity.synonyms && commodity.synonyms.length > 0
                  ? `${commodity.synonyms.length}`
                  : 'None'}
              </dd>
            </div>
          </dl>
          <p className="mt-3 border-t border-terminal-border pt-3 text-[0.6875rem] leading-relaxed text-terminal-text-muted">
            Every figure above is counted from published observations. A zero means no
            qualifying observation exists — it does not mean the commodity is untraded, it
            means we have not collected and verified a price for it yet.
          </p>
        </div>
      </section>

      {/* ----------------------------------------------------- next steps -- */}
      <section aria-label="Work with this commodity">
        <SectionHeader title="Work with this commodity" />
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              href: `/prices/${commodity.slug}`,
              label: 'Full price history',
              detail: 'Every published observation, with market, unit and grade.',
            },
            {
              href: `/charts?commodity=${commodity.slug}`,
              label: 'Chart the series',
              detail: 'Plot the record and compare it against another commodity.',
            },
            {
              href: `/compare?commodity=${commodity.slug}`,
              label: 'Compare markets',
              detail: 'See the same commodity across every market that reports it.',
            },
            {
              href: '/trade/alerts',
              label: 'Set a price alert',
              detail: 'Be told when a new observation crosses a level you choose.',
            },
          ].map((action) => (
            <Link key={action.href} href={action.href} className="terminal-panel group p-4 transition hover:border-harvest-500/50">
              <p className="flex items-center gap-1.5 text-[0.8125rem] font-semibold text-terminal-text">
                {action.label}
                <IconArrowRight
                  className="size-3 text-terminal-text-muted transition group-hover:translate-x-0.5 group-hover:text-harvest-300"
                  aria-hidden="true"
                />
              </p>
              <p className="mt-1 text-[0.6875rem] leading-relaxed text-terminal-text-muted">
                {action.detail}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------ neighbouring -- */}
      {related.length > 0 ? (
        <section aria-label="Related commodities">
          <SectionHeader
            title={category ? `More in ${category.name}` : 'Related commodities'}
            count={related.length}
            action={{ href: '/commodities', label: 'The full catalogue' }}
          />
          <div className="terminal-panel overflow-x-auto">
            <table className="terminal-table">
              <caption className="sr-only">
                Other commodities in the catalogue, with the number of markets that have
                published a price for each.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Commodity</th>
                  <th scope="col">Category</th>
                  <th scope="col" className="text-right">Markets</th>
                  <th scope="col" className="text-right">Observations</th>
                </tr>
              </thead>
              <tbody>
                {related.map((entry) => (
                  <tr key={entry.id}>
                    <th scope="row" className="font-medium">
                      <Link href={`/commodities/${entry.slug}`} className="text-terminal-text hover:text-harvest-300">
                        {entry.name}
                      </Link>
                    </th>
                    <td className="text-terminal-text-secondary">{entry.categoryName ?? '—'}</td>
                    <td className="num text-right">{entry.marketCount ?? 0}</td>
                    <td className="num text-right text-terminal-text-secondary">
                      {entry.observationCount ?? 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {latest ? (
        <p className="text-[0.6875rem] leading-relaxed text-terminal-text-muted">
          The most recent published observation for {commodity.name} was collected on{' '}
          {new Date(latest.collectedAt).toLocaleString('en-NG')}. Freshness describes the
          collection time, not the time this page loaded.{' '}
          <Link
            href={`/prices/${commodity.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-harvest-300 underline decoration-terminal-border underline-offset-2"
          >
            Open the full price history
            <IconArrowRight className="size-3" aria-hidden="true" />
          </Link>
        </p>
      ) : null}
    </PageContainer>
  );
}

/* ------------------------------------------------------------- helpers ---- */

interface MarketRollup {
  marketId: number;
  marketName: string | null;
  stateName: string | null;
  amount: number | null;
  currencyCode: string;
  unitCode: string | null;
  gradeName: string | null;
  verificationStatus: PriceObservation['verificationStatus'];
  collectedAt: string;
}

/** The newest collection timestamp in the record, or `null` when empty. */
function newestCollectedAt(observations: PriceObservation[]): string | null {
  return observations.reduce<string | null>(
    (newest, observation) =>
      newest === null || observation.collectedAt > newest ? observation.collectedAt : newest,
    null,
  );
}

/**
 * The observations inside a day range.
 *
 * The range is anchored to the newest observation in the record rather than to
 * the wall clock. A record whose latest observation is a week old should show
 * its own last ninety days, not a window that ends a week before today and
 * silently drops the most recent data.
 */
function applyRange(observations: PriceObservation[], days: number | null): PriceObservation[] {
  if (days === null) return observations;
  const newest = newestCollectedAt(observations);
  if (newest === null) return observations;
  const cutoff = new Date(new Date(newest).getTime() - days * 86_400_000).toISOString();
  return observations.filter((observation) => observation.collectedAt >= cutoff);
}

/** The most recent published observation per market. */
function groupByMarket(observations: PriceObservation[]): MarketRollup[] {
  const byMarket = new Map<number, PriceObservation>();
  for (const observation of observations) {
    const existing = byMarket.get(observation.marketId);
    if (!existing || observation.collectedAt > existing.collectedAt) {
      byMarket.set(observation.marketId, observation);
    }
  }
  return [...byMarket.values()]
    .map((observation) => ({
      marketId: observation.marketId,
      marketName: observation.marketName ?? null,
      stateName: observation.stateName ?? null,
      amount: observation.normalizedAmount ?? observation.reportedAmount ?? null,
      currencyCode: observation.currencyCode,
      unitCode: observation.unitCode ?? null,
      gradeName: observation.gradeName ?? null,
      verificationStatus: observation.verificationStatus,
      collectedAt: observation.collectedAt,
    }))
    .sort((a, b) => b.collectedAt.localeCompare(a.collectedAt));
}

/** Unique, non-empty values in the order they first appear. */
function uniqueStrings(values: (string | null | undefined)[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    if (!value) continue;
    if (seen.has(value)) continue;
    seen.add(value);
    result.push(value);
  }
  return result;
}

/* ------------------------------------------------------------- fallbacks -- */

/** The profile while its data loads. */
export function ProfileLoading() {
  return (
    <PageContainer>
      <PageHeader
        title="Commodity profile"
        description="Loading the commodity's record, its series and its reporting markets."
      />
      <PanelSkeleton lines={6} />
    </PageContainer>
  );
}

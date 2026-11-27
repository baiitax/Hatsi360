import type { Metadata } from 'next';
import { BRAND } from '@/lib/brand';
import Link from 'next/link';
import { PageHero } from '@/components/ui/PageHero';
import { getPageImage } from '@/lib/images/registry';
import { FAQJsonLd } from '@/components/marketing/StructuredData';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions | Hatsi360 Markets',
  description:
    'Answers about how Hatsi360 Markets collects, verifies and publishes agricultural commodity prices across African markets.',
  alternates: { canonical: '/faq' },
  openGraph: {
    type: 'website',
    siteName: 'Hatsi360 Markets',
    locale: BRAND.locale,
    title: 'Frequently Asked Questions | Hatsi360 Markets',
    description: 'Answers about how Hatsi360 Markets collects and publishes agricultural commodity prices.',
    url: '/faq',
    images: [{ url: '/brand/hatsi360-social-preview.png', width: 1200, height: 630, type: 'image/png' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Frequently Asked Questions | Hatsi360 Markets',
    description: 'Answers about Hatsi360 Markets agricultural intelligence.',
    images: ['/brand/hatsi360-social-preview.png'],
  },
};

const GROUPS = [
  {
    title: 'About the prices',
    faqs: [
      {
        q: 'How often are the prices updated?',
        a: 'Prices are published as agents collect them in the field and verification officers approve them. Every published price shows the time it was collected, so you can judge how current it is rather than relying on a label that says “live”.',
      },
      {
        q: 'Which markets do you cover?',
        a: 'We currently list markets across Lagos, Kano, Jigawa, Kaduna, Katsina, Zamfara, Nasarawa, Borno, Bauchi, Benue and Sokoto, and we are adding more. A market only appears in price results once it has published observations — the full directory is on the Markets page.',
      },
      {
        q: 'Why is there no price for some commodities?',
        a: 'Because no price has been collected and published for them yet. We list the full commodity catalogue so you can see what we track, but we never publish placeholder or estimated prices to fill a gap.',
      },
      {
        q: 'What does “unit not recorded” mean?',
        a: 'The source record did not state whether the price was per bag, per kilogram or per tonne. We show the figure exactly as it was reported and mark it, because converting it would mean guessing. Where the unit is known, it is shown next to the price.',
      },
      {
        q: 'What is the difference between an asking price and a transaction price?',
        a: 'An asking price is what a seller asks for; a transaction price is what a sale actually completed at. They are different numbers and we keep them apart — every price carries its price type, and we never compare one type against another.',
      },
    ],
  },
  {
    title: 'Using Hatsi360',
    faqs: [
      {
        q: 'Is the service free to use?',
        a: 'Yes. Browsing current and historical prices on the website is completely free, and it always will be. Professional and enterprise intelligence — extended history, exports, alerts, API access and custom coverage — is proposed and will be sold on agreement. No payment can be taken on this site yet, and we will not take one until the commercial terms are settled.',
      },
      {
        q: 'Can I compare prices across markets?',
        a: 'Yes, on the Compare page. You pick one commodity and one price type, and we only place figures side by side when their units are compatible. Where the records use different units, we say so and hold the others back.',
      },
      {
        q: 'How current is the historical chart?',
        a: 'The chart plots the median of each day’s observations, with the observed minimum-to-maximum range shown as a band, and a count of observations per day underneath. A day with a single report is visibly thinner than a settled market.',
      },
      {
        q: 'Do you have a mobile app?',
        a: 'Market agents use the Hatsi360 Field App, a mobile-first collection interface built for low-bandwidth conditions with offline capture and background sync. A consumer-facing mobile app is not yet released, and we would rather say that than ship something that does not work offline.',
      },
      {
        q: 'Can I get the data as a spreadsheet?',
        a: 'CSV and spreadsheet exports are part of the proposed professional workspace and are gated by a server-side entitlement. The public price directory is always free to browse and filter, and every figure in it carries the same provenance detail.',
      },
    ],
  },
  {
    title: 'Data collection and partnership',
    faqs: [
      {
        q: 'How can I contribute price data?',
        a: 'We run a network of market agents who collect prices in the field. If you are a major trader or a market association interested in partnering with us, please contact us.',
      },
      {
        q: 'Do you publish price forecasts?',
        a: 'Not on this site. {BRAND.name} does not publish price forecasts. Any forecasting we offer in future will be labelled explicitly as a model-generated estimate, with its method and limitations stated, and evaluated against historical observations.',
      },
      {
        q: 'How do I report a price that looks wrong?',
        a: 'Use the contact page and tell us the commodity, the market and the date. Published prices are never silently overwritten: a correction is published as a new record that supersedes the old one, and the original stays in the audit trail.',
      },
      {
        q: 'Who verifies the prices?',
        a: 'A verification officer reviews each submitted observation against the market’s recent history, the agent’s market notes and any supporting evidence. Every approval, rejection and correction request is recorded with the person, the time and the reason.',
      },
    ],
  },
];

const FAQ_ITEMS = GROUPS.flatMap((group) =>
  group.faqs.map((faq) => ({ question: faq.q, answer: faq.a })),
);

export default function FaqPage() {
  return (
    <>
      <FAQJsonLd items={FAQ_ITEMS} />
      <PageHero
        eyebrow="FAQs"
        title="Your questions, answered"
        lede="How we collect prices, what the labels on a price mean, and what we deliberately do not publish."
        breadcrumbs={[{ label: 'FAQs' }]}
        image={getPageImage('faq.hero')}
      />

      <div className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[16rem_1fr]">
          <nav aria-label="FAQ sections" className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-xs font-bold uppercase tracking-widest text-ink-500">Sections</h2>
            <ul className="mt-3 space-y-2">
              {GROUPS.map((group) => (
                <li key={group.title}>
                  <a
                    href={`#${group.title.toLowerCase().replace(/[^a-z]+/g, '-')}`}
                    className="text-sm font-medium text-ink-700 hover:text-brand-700"
                  >
                    {group.title}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-xl border border-ink-200 bg-white p-4">
              <p className="text-sm text-ink-600">
                Still stuck?{' '}
                <Link href="/contact" className="font-semibold text-brand-700 hover:text-brand-800">
                  Contact our team
                </Link>
                .
              </p>
            </div>
          </nav>

          <div className="space-y-12">
            {GROUPS.map((group) => (
              <section
                key={group.title}
                id={group.title.toLowerCase().replace(/[^a-z]+/g, '-')}
                className="scroll-mt-28"
              >
                <h2 className="text-2xl font-bold tracking-tight">{group.title}</h2>
                <div className="mt-5 space-y-3">
                  {group.faqs.map((faq) => (
                    <details key={faq.q} className="card group overflow-hidden">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left">
                        <span className="font-semibold text-ink-900">{faq.q}</span>
                        <span
                          aria-hidden="true"
                          className="shrink-0 text-brand-600 transition-transform group-open:rotate-45"
                        >
                          ＋
                        </span>
                      </summary>
                      <div className="border-t border-ink-100 px-5 py-4 text-sm leading-relaxed text-ink-600">
                        {faq.a}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

import Head from 'next/head';
import { SiteLink as Link, usePageAddress, useSiteHref } from '@/components/i18n/PageAddress';
import SEO from '@/components/SEO';
import Fade from '@/components/ui/Fade';
import { parseBlocks } from '@/components/dispute-rules/RulesMarkdown';
import { answerText, renderWithLinks } from '@/components/faq/FaqAnswer';
import { EYEBROW, FAQItem } from '@/components/faq/FaqSections';
import { btnPrimary } from '@/utils/landingStyles';
import { usePageLocale, usePageT } from '@/config/locales';
import type { LandingPage, LandingTable, RelatedPage } from '@/lib/content/types';

/**
 * The one template every search landing page is drawn with (content/pages). It follows /faq:
 * the same column, eyebrow, type and question-and-answer rows, inside the site's header and
 * footer, so these pages read as part of the site and not as a campaign bolted on to it.
 *
 * Everything a search engine or an assistant should read is in the HTML as served: the answers
 * are native <details>, never rendered on click.
 *
 * It is handed its page, and the headings of the pages it points to, by pages/[...slug].tsx. It
 * must not import the content itself: that would put every page's words in every page's bundle.
 *
 * A page's Spanish (name.es.json) has an address of its own, /es/<path> (pages/es/[...slug].tsx),
 * where this template is handed the Spanish words as `page` and its links stay in Spanish
 * (SiteLink). At the English address `es` is still handed over, for a partner brand that names
 * Spanish as its language: everyone else reads English there.
 */

const BASE_URL = 'https://stabledrop.me';
const LINK = 'text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 underline';

/** A Markdown field as body copy: paragraphs and lists, with links. */
function Prose({ markdown, className = '' }: { markdown: string; className?: string }) {
  return (
    <div className={`space-y-4 text-base text-secondary-600 dark:text-secondary-300 leading-relaxed ${className}`}>
      {parseBlocks(markdown).map((block, i) => {
        if (block.kind === 'list') {
          const List = block.ordered ? 'ol' : 'ul';
          return (
            <List key={i} className={`${block.ordered ? 'list-decimal' : 'list-disc'} pl-5 space-y-2`}>
              {block.items.map((item, j) => <li key={j}>{renderWithLinks(item.text)}</li>)}
            </List>
          );
        }
        return <p key={i}>{renderWithLinks(block.text)}</p>;
      })}
    </div>
  );
}

function Table({ table }: { table: LandingTable }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full text-sm text-left border-collapse">
        <thead>
          <tr className="border-b border-secondary-200 dark:border-secondary-700">
            {table.head.map((cell) => (
              <th key={cell} scope="col" className="py-3 pr-6 font-medium text-secondary-900 dark:text-white">{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i} className="border-b border-secondary-100 dark:border-secondary-800 align-top">
              {row.map((cell, j) => (
                <td key={j} className={`py-3 pr-6 ${j === 0 ? 'text-secondary-900 dark:text-white' : 'text-secondary-600 dark:text-secondary-300'}`}>
                  {renderWithLinks(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** What a search engine is told about the page: the article, its trail and its questions. */
export function landingStructuredData(page: LandingPage, href: (path: string) => string = (path) => path, language?: string) {
  const url = `${BASE_URL}${href(page.path)}/`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: page.heading,
      description: page.seo.description,
      dateModified: page.updated,
      ...(language ? { inLanguage: language } : {}),
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'Stabledrop', url: BASE_URL },
      publisher: { '@type': 'Organization', name: 'Stabledrop', url: BASE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: page.breadcrumbs.map((crumb, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: crumb.label,
        item: `${BASE_URL}${href(crumb.href).replace(/\/?$/, '/')}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: answerText(item.a) },
      })),
    },
  ];
}

export interface LandingPageProps {
  page: LandingPage;
  related: RelatedPage[];
  /** The same page in Spanish, where it has been written. */
  es?: { page: LandingPage; related: RelatedPage[] };
}

export default function LandingPageView({ page: english, related: englishRelated, es }: LandingPageProps) {
  const t = usePageT();
  const href = useSiteHref();
  const address = usePageAddress();
  const spanish = usePageLocale() === 'es' && es;
  const page = spanish ? spanish.page : english;
  const related = spanish ? spanish.related : englishRelated;
  const border = 'border-t border-secondary-100 dark:border-secondary-800';
  const column = 'max-w-5xl mx-auto px-6 sm:px-8';

  return (
    <>
      <SEO
        title={page.seo.title}
        description={page.seo.description}
        keywords={page.seo.keywords}
        canonical={page.path}
        ogType="article"
        structuredData={landingStructuredData(page, href, address?.locale)}
      />
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,300;6..72,400&display=swap"
          rel="stylesheet"
        />
      </Head>

      <article className="bg-white dark:bg-secondary-900 transition-colors">
        <header className={`${column} pt-20 lg:pt-28 pb-10 lg:pb-12`}>
          <Fade>
            <nav aria-label={t('landing.breadcrumb')} className="mb-8 text-xs text-secondary-400 dark:text-secondary-500">
              <ol className="flex flex-wrap gap-x-2">
                {page.breadcrumbs.map((crumb, i) => (
                  <li key={crumb.href} className="flex gap-x-2">
                    {i > 0 && <span aria-hidden="true">/</span>}
                    {i < page.breadcrumbs.length - 1 ? (
                      <Link href={crumb.href} className="hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors">{crumb.label}</Link>
                    ) : (
                      <span aria-current="page">{crumb.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
            <p className={`${EYEBROW} mb-6`}>{page.eyebrow}</p>
            <h1 className="text-4xl sm:text-5xl font-semibold text-secondary-900 dark:text-white leading-[1.1] tracking-tight max-w-3xl">
              {page.heading}
            </h1>
            <Prose markdown={page.lead} className="mt-8 max-w-3xl text-lg" />
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 items-center">
              {page.actions.map((action, i) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className={i === 0 ? btnPrimary : `text-sm ${LINK}`}
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </Fade>
        </header>

        {page.sections.map((section) => (
          <section key={section.id} id={section.id} className={border} aria-labelledby={`${section.id}-heading`}>
            <div className={`${column} py-10 lg:py-12`}>
              <Fade>
                <h2 id={`${section.id}-heading`} className="text-2xl font-semibold text-secondary-900 dark:text-white tracking-tight max-w-3xl">
                  {section.heading}
                </h2>
                <Prose markdown={section.body} className="mt-5 max-w-3xl" />
                {section.table && <Table table={section.table} />}
              </Fade>
            </div>
          </section>
        ))}

        <section id="questions" className={border} aria-labelledby="questions-heading">
          <div className={`${column} py-10 lg:py-12`}>
            <Fade>
              <h2 id="questions-heading" className="text-2xl font-semibold text-secondary-900 dark:text-white tracking-tight">
                {t('landing.questions')}
              </h2>
              <div className="mt-4 max-w-3xl divide-y divide-secondary-100 dark:divide-secondary-800">
                {page.faq.map((item) => (
                  <div key={item.id} id={item.id}>
                    <FAQItem question={item.q}>
                      <Prose markdown={item.a} className="text-sm" />
                    </FAQItem>
                  </div>
                ))}
              </div>
            </Fade>
          </div>
        </section>

        {related.length > 0 && (
          <section className={border} aria-labelledby="related-heading">
            <div className={`${column} py-10 lg:py-12`}>
              <Fade>
                <h2 id="related-heading" className={EYEBROW}>{t('landing.readNext')}</h2>
                <ul className="mt-5 space-y-3">
                  {related.map((other) => (
                    <li key={other.path}>
                      <Link href={other.path} className={LINK}>{other.heading}</Link>
                    </li>
                  ))}
                </ul>
              </Fade>
            </div>
          </section>
        )}
      </article>
    </>
  );
}

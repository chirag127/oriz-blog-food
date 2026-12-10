import Link from 'next/link';
import { Breadcrumbs } from '@/components/blog/Breadcrumbs';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Privacy policy',
  description: 'How Oriz Food & Cooking handles analytics, consent and ads.',
  path: 'privacy/',
});

export default function PrivacyPage() {
  return (
    <div data-pagefind-ignore="all" className="max-w-3xl">
      <Breadcrumbs
        items={[
          { label: 'Oriz', href: 'https://oriz.in/' },
          { label: 'Blog', href: 'https://oriz.in/blog/' },
          { label: 'Food & Cooking', href: '/' },
          { label: 'Privacy' },
        ]}
      />

      <article className="blog-prose prose prose-neutral max-w-none dark:prose-invert">
        <h1>Privacy policy</h1>
        <p>
          Oriz Food &amp; Cooking is a static website. Reading articles does not require an account, and site
          search (Pagefind) runs locally in your browser without sending your search terms to a server.
        </p>

        <h2>Analytics and consent</h2>
        <ul>
          <li>
            <strong>Cloudflare Web Analytics</strong> is cookieless and runs without tracking you across
            sites.
          </li>
          <li>
            <strong>Optional analytics</strong> (Google Analytics, Microsoft Clarity, PostHog) load only if
            configured and only after you accept in the consent banner. Global Privacy Control is treated as
            reject.
          </li>
          <li>
            You can change your choice any time using the <strong>Privacy choices</strong> button in the
            footer.
          </li>
        </ul>

        <h2>Advertising</h2>
        <p>
          When ads are enabled on Oriz, AdSense loads only after idle or interaction, never on Data Saver or
          2G connections, and never on pages marked sensitive. You can turn ads off on this device from{' '}
          <a href="https://oriz.in/settings/">Oriz settings</a>.
        </p>

        <h2>Contact</h2>
        <p>
          Questions or corrections? Visit the <a href="https://oriz.in/help/">Oriz help page</a> or return to{' '}
          <Link href="/">all food guides</Link>.
        </p>
      </article>
    </div>
  );
}

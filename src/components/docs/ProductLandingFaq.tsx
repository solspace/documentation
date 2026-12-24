import { FaqCards } from './Cards';
import styles from '@site/craft-freeform/intro.module.css';

export default function ProductLandingFaq({ product }: { product: 'Calendar' | 'Freeform' }) {
  const editionUpgrade = product === 'Calendar'
    ? 'Upgrade to Pro and pay the difference in price. You keep your calendars and events.'
    : 'Upgrade to Lite or Pro and pay the difference in price. You keep your forms and submissions.';

  return (
    <section id="faq" className={styles.faq} aria-labelledby="faq-heading">
      <div className={styles.sectionIntro}>
        <h2 id="faq-heading">Frequently asked questions</h2>
      </div>
      <FaqCards
        items={[
          {
            title: `Can I try ${product} before I buy?`,
            description: `Try every feature on a private development or staging domain for as long as you need.
              Buy a license before launching on a public site. See <a href="https://craftcms.com/knowledge-base/how-craft-license-enforcement-works">how Craft handles trial licenses</a>.`,
          },
          {
            title: `How do I install ${product}?`,
            description: `Follow the <a href="./setup/installing-updating/">installation guide</a> to install ${product} from the Craft Plugin Store or with Composer.`,
          },
          {
            title: 'How many sites does a license cover?',
            description: `You need one ${product} license per Craft license. A Craft multi-site install uses one ${product} license,
              and development and staging copies of that install share it.`,
          },
          {
            title: 'Can I upgrade to a different edition later?',
            description: `${editionUpgrade} See <a href="./setup/installing-updating/#changing-editions">Changing Editions</a> for the steps.`,
          },
          {
            title: 'What happens when updates and support expire?',
            description: `A paid license includes one year of updates and support. You can keep using the installed version and
              renew at any time for another year of updates and support.`,
          },
          {
            title: 'Do you offer a nonprofit discount?',
            description: `Eligible nonprofits receive 20% off the regular price. <a href="/support/">Contact support</a> with proof of nonprofit status.`,
          },
          {
            title: 'Where can I find the refund policy?',
            description: `See the <a href="/license-agreement/">Solspace license agreement</a> for refund terms.`,
          },
          {
            title: 'How do I get support?',
            description: `<a href="/support/">Open a private support ticket</a> or <a href="https://github.com/solspace/craft-${product.toLowerCase()}/issues/new/choose">report an issue on GitHub</a>.`,
          },
        ]}
      />
    </section>
  );
}

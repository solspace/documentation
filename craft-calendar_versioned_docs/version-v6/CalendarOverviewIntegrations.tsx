import Link from '@docusaurus/Link';
import styles from '@site/craft-freeform/intro.module.css';
import directory from './CalendarOverviewIntegrations.module.css';

const delivery = './bookings/notifications/#check-delivery';
const spam = './configuration/settings/#spam-protection';
const demo = './configuration/demo-templates/';

const groups = [
  {
    title: 'Craft plugins and APIs',
    description: 'Import events, build headless sites, and connect AI clients.',
    items: [
      { label: 'Feed Me', icon: 'integrations/feed-me.svg', to: './events/importing/#map-and-test-the-feed' },
      { label: 'Freeform', icon: 'cards/freeform-blue.svg', to: './events/importing/#create-events-from-freeform-submissions' },
      { label: 'GraphQL', icon: 'cards/graphql.svg', to: './graphql/' },
      { label: 'Craft MCP', icon: 'cards/mcp.svg', to: './mcp/' },
      { label: 'SolspaceAI (Pro)', icon: 'cards/solspace-ai.svg', to: './configuration/solspace-ai/' },
    ],
  },
  {
    title: 'Front-end and sharing',
    description: 'Style the demos or share ICS feeds with Apple Calendar, Google Calendar, and Outlook.',
    items: [
      { label: 'Tailwind CSS', icon: 'integrations/tailwind.svg', to: demo },
      { label: 'Bootstrap', icon: 'integrations/bootstrap.svg', to: demo },
      { label: 'FullCalendar', icon: 'integrations/fullcalendar.svg', to: './guides/templating/fullcalendar/' },
      { label: 'ICS feeds (Pro)', icon: 'old/ics.png', to: './events/exporting/#ics-subscriptions' },
    ],
  },
  {
    title: 'Spam protection',
    description: 'Add CAPTCHA to public event forms and booking requests.',
    items: [
      { label: 'Cloudflare Turnstile', icon: 'integrations/turnstile.svg', to: spam },
      { label: 'hCaptcha', icon: 'integrations/hcaptcha.svg', to: spam },
      { label: 'Google reCAPTCHA', icon: 'integrations/recaptcha.svg', to: spam },
    ],
  },
  {
    title: 'Booking email (Pro)',
    description: 'Send through Craft mail and track delivery with supported providers.',
    items: [
      { label: 'SendGrid', icon: 'integrations/sendgrid.svg', to: delivery },
      { label: 'Postmark', icon: 'integrations/postmark.svg', to: delivery },
      { label: 'Mailgun', icon: 'integrations/mailgun.svg', to: delivery },
    ],
  },
];

export default function CalendarOverviewIntegrations() {
  return (
    <section className={`${styles.catalogs} ${directory.section}`} id="integrations" aria-labelledby="calendar-integrations-heading">
      <div className={`${styles.catalogHeader} ${directory.heading}`}>
        <h2 id="calendar-integrations-heading">Calendar <span>integrations.</span></h2>
      </div>
      <div className={directory.groups}>
        {groups.map(({ title, description, items }) => (
          <section key={title} className={`${styles.catalogBand} ${directory.group}`}>
            <div className={`${styles.sectionIntro} ${directory.intro}`}>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
            <ul className={`${styles.iconGrid} ${directory.tiles}`} data-icons="integrations">
              {items.map(({ label, icon, to }) => (
                <li key={label}>
                  <Link to={to} className={directory.tile}>
                    <img src={`/icons/${icon}`} alt="" width="32" height="32" loading="lazy" />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

import Link from '@docusaurus/Link';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import Icons from '@site/static/icons/cards';
import styles from '@site/craft-freeform/intro.module.css';

const features = [
  {
    label: 'Events',
    title: 'Publish and manage events',
    description: 'Create one-time or recurring events in Craft. Edit individual dates, publish drafts, and display event schedules on your site.',
    icon: Icons.EventManagementIcon,
    links: [
      { label: 'Explore Events', to: './events/' },
      { label: 'Build event templates', to: './templates/events/' },
    ],
  },
  {
    label: 'Bookings',
    title: 'Take bookings with Pro',
    description: 'Set availability for appointments, rooms, or equipment. Take reservations on your site and manage requests and changes in Craft.',
    icon: Icons.DateTimeIcon,
    links: [
      { label: 'Explore Bookings', to: './bookings/' },
      { label: 'Build booking forms', to: './templates/bookings/forms/' },
    ],
  },
];

export default function CalendarOverviewTour() {
  const rail = useRef<HTMLDivElement>(null);
  const railId = useId();
  const [activeIndex, setActiveIndex] = useState(0);

  function showFeature(index: number) {
    const card = rail.current?.children[index] as HTMLElement | undefined;
    if (card && rail.current) {
      const first = rail.current.firstElementChild as HTMLElement;
      rail.current.scrollTo({ left: card.offsetLeft - first.offsetLeft });
    }
  }

  function syncActiveFeature() {
    const track = rail.current;
    if (!track) return;

    const [first, second] = Array.from(track.children) as HTMLElement[];
    const halfway = (second.offsetLeft - first.offsetLeft) / 2;
    setActiveIndex(track.scrollLeft < halfway ? 0 : 1);
  }

  function handleRailKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;

    const targets = { ArrowLeft: activeIndex - 1, ArrowRight: activeIndex + 1, Home: 0, End: features.length - 1 };
    const target = targets[event.key as keyof typeof targets];
    if (target !== undefined) {
      event.preventDefault();
      showFeature(target);
    }
  }

  return (
    <section id="key-features" className={`${styles.featureTour} ${styles.calendarTour}`} aria-labelledby="calendar-tour-heading">
      <div className={styles.tourHeader}>
        <h2 id="calendar-tour-heading">Calendar <span>in action.</span></h2>
      </div>
      <div ref={rail} id={railId} className={styles.tourRail} role="region" aria-label="Feature cards"
        tabIndex={0} onScroll={syncActiveFeature} onKeyDown={handleRailKeys}>
        {features.map((feature) => (
          <section key={feature.label} className={styles.featureStory} data-tone="warm"
            aria-labelledby={`${railId}-${feature.label}`}>
            <div className={styles.featureCopy}>
              <img className={styles.calendarTourIcon} src={`/icons/cards/${feature.icon}.svg`} alt="" width="56" height="56" />
              <div className={styles.storyCopy}>
                <h3 id={`${railId}-${feature.label}`}>{feature.title}</h3>
                <p>{feature.description}</p>
                <div className={styles.storyActions}>
                  {feature.links.map(({ label, to }) => (
                    <Link key={to} to={to} className={styles.textAction}>
                      <span>{label}</span><span aria-hidden="true">→</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <div className={`${styles.storyMedia} ${styles.featureVideo}`} aria-hidden="true">
              <div className={`${styles.previewFrame} ${styles.calendarTourPlaceholder}`} />
            </div>
          </section>
        ))}
      </div>
      <div className={styles.tourControls} role="group" aria-label="Feature tour controls">
        <div className={styles.tourSteps} role="group" aria-label="Jump to a feature">
          {features.map(({ label }, index) => (
            <button key={label} type="button" aria-controls={railId} aria-label={label}
              aria-current={activeIndex === index ? 'true' : undefined} onClick={() => showFeature(index)}>
              <span className={styles.tourStepLabel}>{label}</span>
            </button>
          ))}
        </div>
        <div className={styles.tourArrows}>
          <button type="button" aria-controls={railId} aria-label="Previous feature" disabled={activeIndex === 0}
            onClick={() => showFeature(activeIndex - 1)}>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M16 10H4m5-5-5 5 5 5" />
            </svg>
          </button>
          <button type="button" aria-controls={railId} aria-label="Next feature" disabled={activeIndex === features.length - 1}
            onClick={() => showFeature(activeIndex + 1)}>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 10h12m-5-5 5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}

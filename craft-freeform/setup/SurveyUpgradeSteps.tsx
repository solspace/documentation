import React, { useEffect, type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import Details from '@theme/Details';
import styles from './updating-freeform-4.module.css';

const stepsId = 'surveys-and-polls-upgrade-steps';
const stepsHash = `#${stepsId}`;

function revealSteps() {
  const details = document.getElementById(stepsId);
  if (details?.getAttribute('data-collapsed') === 'true') {
    details.querySelector('summary')?.click();
  }
  return details;
}

export function SurveyUpgradeSteps({ children }: { children: ReactNode }) {
  useEffect(() => {
    const revealLinkedSteps = () => {
      if (window.location.hash === stepsHash) {
        revealSteps()?.scrollIntoView({ behavior: 'instant' });
      }
    };

    revealLinkedSteps();
    window.addEventListener('hashchange', revealLinkedSteps);
    return () => window.removeEventListener('hashchange', revealLinkedSteps);
  }, []);

  return (
    <Details
      id={stepsId}
      className={`doc-compact-disclosure ${styles.surveyDisclosure}`}
      summary="Surveys & Polls upgrade steps"
    >
      {children}
    </Details>
  );
}

export function SurveyUpgradeLink() {
  return (
    <Link
      href={stepsHash}
      className="doc-md-inline-link"
      onClick={(event) => {
        if (!event.defaultPrevented && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
          revealSteps();
        }
      }}
    >
      Surveys &amp; Polls upgrade steps
    </Link>
  );
}

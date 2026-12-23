import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { calendarLogo } from './calendarBrand';
import styles from './CalendarWordmark.module.css';

export default function CalendarWordmark({ alt, className }: {
  alt: string;
  className?: string;
}) {
  const logo = useBaseUrl(calendarLogo);

  return (
    <span className={clsx(styles.wordmark, className)} role="img" aria-label={alt}>
      <img src={logo} width="96" height="96" alt="" />
      <span aria-hidden="true">Calendar</span>
    </span>
  );
}

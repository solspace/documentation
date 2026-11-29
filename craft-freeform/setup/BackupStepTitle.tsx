import { WarningIcon } from '@site/src/theme/Admonition/BannerIcons';
import styles from './BackupStepTitle.module.css';

export default function BackupStepTitle({ children }: { children: string }) {
  return <span className={styles.backupStepTitle}>{children} <WarningIcon /></span>;
}

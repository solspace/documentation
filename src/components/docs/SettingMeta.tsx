import styles from './SettingMeta.module.css';

type Props = {
  configKey: string;
  keyLabel?: string;
  defaultValue: string;
  example?: string;
};

export function SettingMeta({configKey, keyLabel = 'Configuration key', defaultValue, example}: Props) {
  return (
    <dl className={styles.metadata} data-setting-meta="">
      <div><dt>{keyLabel}</dt><dd><code>{configKey}</code></dd></div>
      <div><dt>Default</dt><dd><code>{defaultValue}</code></dd></div>
      {example && <div><dt>Example</dt><dd><code>{example}</code></dd></div>}
    </dl>
  );
}

import React, { useState } from 'react';
import IconClose from '@theme/Icon/Close';
import IconCopy from '@theme/Icon/Copy';
import IconSuccess from '@theme/Icon/Success';
import styles from './RegexBuilder.module.css';

const formats = {
  digits: { label: 'Digits', characters: '0-9', example: '12345' },
  alphanumeric: { label: 'Letters and digits', characters: 'A-Za-z0-9', example: 'AB123' },
  reference: { label: 'Letters, digits, and hyphens', characters: 'A-Za-z0-9-', example: 'AB-12' },
  order: { label: 'Order reference (ORD-0421)', expression: '^[A-Z]{3}-[0-9]{4}$', example: 'ORD-0421' },
  zip: { label: 'US ZIP code (with optional ZIP+4)', expression: '^[0-9]{5}(?:-[0-9]{4})?$', example: '02115-1234' },
};

type Format = keyof typeof formats;

export default function RegexBuilder() {
  const [format, setFormat] = useState<Format>('digits');
  const [length, setLength] = useState('5');
  const [maximum, setMaximum] = useState('');
  const [prefix, setPrefix] = useState('');
  const [testValue, setTestValue] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const formatOptions = formats[format];
  const preset = 'expression' in formatOptions;
  const minimum = Number(length);
  const upper = maximum === '' ? minimum : Number(maximum);
  const validMinimum = Number.isInteger(minimum) && minimum >= 1 && minimum <= 128;
  const validMaximum = Number.isInteger(upper) && upper >= minimum && upper <= 128;
  const validLength = preset || (validMinimum && validMaximum);
  let expression = '';
  let example = formatOptions.example;

  if (preset) {
    expression = formatOptions.expression;
  } else if (validLength) {
    const literalPrefix = prefix.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    const quantifier = upper === minimum ? minimum : `${minimum},${upper}`;
    expression = `^${literalPrefix}[${formatOptions.characters}]{${quantifier}}$`;
    example = prefix + example.repeat(Math.ceil(minimum / example.length)).slice(0, minimum);
  }

  const value = testValue ?? example;
  const pattern = expression ? '/' + expression + '/' : '';
  let feedback = 'Enter a value to test.';
  let feedbackTone = '';
  let FeedbackIcon: typeof IconSuccess | typeof IconClose | undefined;
  if (!validLength) {
    feedback = 'Use whole numbers from 1 to 128. The maximum must be at least the length.';
    feedbackTone = styles.mismatch;
    FeedbackIcon = IconClose;
  } else if (value) {
    const matches = new RegExp(expression).test(value);
    feedback = matches ? 'Matches the pattern.' : 'Does not match the pattern.';
    feedbackTone = matches ? styles.match : styles.mismatch;
    FeedbackIcon = matches ? IconSuccess : IconClose;
  }

  async function copyPattern() {
    try {
      await navigator.clipboard.writeText(pattern);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  }

  return (
    <div className={styles.builder}>
      <div className={styles.options}>
        <label className={styles.field}>
          Pattern type
          <span className={styles.select}>
            <select value={format} onChange={(event) => {
              const next = event.target.value as Format;
              setFormat(next);
              setCopyStatus('idle');
            }}>
              {Object.entries(formats).map(([key, option]) => (
                <option key={key} value={key}>{option.label}</option>
              ))}
            </select>
          </span>
        </label>
        {!preset && (
          <label className={styles.field}>
            Required prefix (optional)
            <input type="text" value={prefix} maxLength={64} placeholder="e.g. ORD-" spellCheck={false} onChange={(event) => {
              setPrefix(event.target.value);
              setCopyStatus('idle');
            }} />
          </label>
        )}
      </div>

      {!preset && (
        <div className={styles.options}>
          <label className={styles.field}>
            {maximum === '' ? 'Exact length' : 'Minimum length'}
            <input type="number" min="1" max="128" value={length} aria-invalid={!validMinimum} onChange={(event) => {
              setLength(event.target.value);
              setCopyStatus('idle');
            }} />
          </label>
          <label className={styles.field}>
            Maximum length (optional)
            <input type="number" min={validMinimum ? minimum : 1} max="128" value={maximum} aria-invalid={maximum !== '' && !validMaximum} onChange={(event) => {
              setMaximum(event.target.value);
              setCopyStatus('idle');
            }} />
          </label>
        </div>
      )}

      <div className={styles.pattern}>
        <label className={styles.field}>
          Freeform pattern
          <input className={styles.output} type="text" value={pattern} readOnly />
        </label>
        <button type="button" disabled={!validLength} onClick={copyPattern}>
          {copyStatus === 'copied' ? <IconSuccess aria-hidden="true" /> : <IconCopy aria-hidden="true" />}
          {copyStatus === 'copied' ? 'Copied' : 'Copy pattern'}
        </button>
      </div>

      <label className={styles.field}>
        Test a value
        <input type="text" value={value} maxLength={512} spellCheck={false} onChange={(event) => setTestValue(event.target.value)} />
      </label>
      <div className={`${styles.feedback} ${feedbackTone}`} role="status">
        {FeedbackIcon && <FeedbackIcon aria-hidden="true" />}
        <span>{feedback}</span>
      </div>
      {copyStatus === 'failed' && <div className={styles.feedback} role="status">Select the pattern to copy it manually.</div>}
    </div>
  );
}

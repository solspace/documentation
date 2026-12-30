import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ChangeEvent, type PropsWithChildren } from 'react';
import { WarningIcon } from '@site/src/theme/Admonition/BannerIcons';
import { inspectRestrictedTwig, type TwigWarning } from './restrictedTwigDemo';
import styles from './TwigEditingIllustration.module.css';

const ToggleCueContext = createContext<{ dismissed: boolean; dismiss: () => void } | null>(null);

export function TwigEditingExamples({ children }: PropsWithChildren) {
  const [dismissed, setDismissed] = useState(false);

  return (
    <ToggleCueContext.Provider value={{ dismissed, dismiss: () => setDismissed(true) }}>
      {children}
    </ToggleCueContext.Provider>
  );
}

type TwigSettingProps = {
  on: boolean;
  label: string;
  scope: string;
  note?: string;
  resultId: string;
  suggest?: boolean;
  onToggle?: () => void;
};

function TwigSetting({ on, label, scope, note, resultId, suggest, onToggle }: TwigSettingProps) {
  const labelId = useId();
  const scopeId = useId();
  const noteId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const interactive = Boolean(onToggle);
  const cues = useContext(ToggleCueContext);
  const cueEnabled = suggest && interactive && !cues?.dismissed;
  const [showMotion, setShowMotion] = useState(false);

  useEffect(() => {
    if (!cueEnabled || !toggle.current || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(([entry]) => {
      setShowMotion(entry.intersectionRatio >= 0.75);
    }, { threshold: 0.75 });

    observer.observe(toggle.current);
    return () => observer.disconnect();
  }, [cueEnabled]);

  return (
    <div className={styles.setting}>
      <span id={scopeId} className={styles.scope}>{scope}</span>
      <div className={styles.settingValue}>
        <strong id={labelId}>{label}</strong>
        <button
          ref={toggle}
          type="button"
          role="switch"
          aria-checked={on}
          disabled={!interactive}
          aria-labelledby={labelId}
          aria-describedby={note ? `${scopeId} ${noteId}` : scopeId}
          aria-controls={interactive ? resultId : undefined}
          className={styles.toggle}
          data-on={on || undefined}
          data-cue={cueEnabled || undefined}
          data-motion={(cueEnabled && showMotion) || undefined}
          onClick={() => {
            cues?.dismiss();
            onToggle?.();
          }}
        >
          <span className={styles.track} aria-hidden="true">
            <span className={styles.thumb}>{on && <span className={styles.tick} />}</span>
          </span>
          <span className={styles.toggleText} aria-hidden="true">{on ? 'On' : 'Off'}</span>
        </button>
      </div>
      {note && <p id={noteId} className={styles.settingNote}>{note}</p>}
    </div>
  );
}

type Example = 'admin' | 'advanced-editor' | 'basic-editor';

const exampleLabels: Record<Example, string> = {
  admin: 'Admin editing a database notification template',
  'advanced-editor': 'Non-admin editor working with an advanced database notification template',
  'basic-editor': 'Non-admin editor editing a notification with restricted Twig',
};

const restrictedSubject = 'New request for {{ form.name }}';
const advancedExpression = '{{ currentSite.name }}';
const advancedSubject = `New request for ${advancedExpression}`;
const initialMessages: Record<Example, string> = {
  admin: '<p>Thanks for getting in touch. Our team will reply within two business days.</p>',
  'advanced-editor': '<p>Thanks for submitting {{ form.name }}.</p>',
  'basic-editor': '<p>A new request came in through {{ form.name }}.</p>',
};
const advancedMessageExample = `<p>Sent from ${advancedExpression}.</p>`;

const restrictedTemplateHint = 'With advanced Twig off for this template, both fields use restricted Twig.';

const fieldHints = {
  admin: {
    advanced: 'Both fields can use Craft variables such as the site name.',
    restricted: 'With this switch off, both fields use restricted Twig.',
  },
  'advanced-editor': {
    advanced: 'The editor can change both fields, including their advanced Twig.',
    restricted: 'The Subject is read-only, and its saved advanced Twig still renders in the email. The Message Body stays editable with restricted Twig.',
    templateOff: restrictedTemplateHint,
  },
  'basic-editor': {
    advanced: 'The editor can use restricted or advanced Twig in both fields.',
    restricted: 'The editor can use restricted Twig in both fields. Adding advanced Twig requires the site-wide permission.',
    templateOff: restrictedTemplateHint,
  },
};

function HighlightedTwig({ value, warnings }: { value: string; warnings: TwigWarning[] }) {
  let cursor = 0;
  const expressions = new Map(warnings.map(warning => [warning.start, warning]));
  const pieces = [...expressions.values()].map(({ start, end }) => {
    const before = value.slice(cursor, start);
    cursor = end;

    return (
      <React.Fragment key={start}>
        {before}
        <mark>{value.slice(start, end)}</mark>
      </React.Fragment>
    );
  });

  return <span>{pieces}{value.slice(cursor)}</span>;
}

type TwigInputProps = {
  id: string;
  hintId: string;
  initialValue: string;
  validate: boolean;
  readOnly?: boolean;
  multiline?: boolean;
  example?: { text: string; buttonLabel: string };
};

function TwigInput({ id, hintId, initialValue, validate, readOnly, multiline, example }: TwigInputProps) {
  const [value, setValue] = useState(initialValue);
  const input = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const setInput = useCallback((element: HTMLInputElement | HTMLTextAreaElement | null) => {
    input.current = element;
  }, []);
  const highlight = useRef<HTMLDivElement>(null);
  const focusAfterInsert = useRef(false);
  const warnings = validate ? inspectRestrictedTwig(value) : [];
  const messages = new Map(warnings.map(warning => [`${warning.kind} ${warning.name}`, warning]));
  const hasWarnings = warnings.length > 0;
  const warningId = `${id}-warnings`;

  function syncHighlight() {
    if (!input.current || !highlight.current) return;

    highlight.current.scrollLeft = input.current.scrollLeft;
    highlight.current.scrollTop = input.current.scrollTop;
  }

  useEffect(() => {
    if (!focusAfterInsert.current || !input.current) return;

    focusAfterInsert.current = false;
    const field = input.current;
    field.focus({ preventScroll: true });
    field.setSelectionRange(value.length, value.length);
    if (multiline) field.scrollTop = field.scrollHeight;
    else field.scrollLeft = field.scrollWidth;
    syncHighlight();
  }, [multiline, value]);

  function insertAdvancedExpression() {
    if (!example) return;

    const separator = multiline ? '\n' : ' ';
    const needsSeparator = value && !value.endsWith(separator);
    focusAfterInsert.current = true;
    setValue(`${value}${needsSeparator ? separator : ''}${example.text}`);
  }

  const inputProps = {
    ref: setInput,
    id,
    value,
    readOnly,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValue(event.target.value),
    onScroll: syncHighlight,
    spellCheck: false,
    'aria-invalid': hasWarnings || undefined,
    'aria-describedby': `${hintId}${hasWarnings ? ` ${warningId}` : ''}`,
  };

  return (
    <>
      <div className={styles.twigInput} data-warning={hasWarnings || undefined} data-multiline={multiline || undefined}>
        {hasWarnings && (
          <div
            className={styles.twigHighlight}
            aria-hidden="true"
            ref={element => {
              highlight.current = element;
              syncHighlight();
            }}
          >
            <HighlightedTwig value={value} warnings={warnings} />
            {multiline && '\u200b'}
          </div>
        )}
        {multiline ? <textarea {...inputProps} rows={4} wrap="off" /> : <input {...inputProps} type="text" />}
      </div>
      <div id={warningId} className={styles.warningRegion} aria-live="polite">
        {hasWarnings && (
          <ul className={styles.warnings}>
            {[...messages.values()].map(({ kind, name }) => (
              <li key={`${kind} ${name}`}>
                <WarningIcon />
                {kind === 'Variable'
                  ? <span><code>{name}</code> is a Craft variable and requires advanced Twig.</span>
                  : <span>{kind} <code>{name}</code> is unavailable in restricted Twig.</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
      {example && (
        <button
          type="button"
          className={styles.tryExample}
          aria-label={example.buttonLabel}
          aria-controls={id}
          disabled={value.includes(advancedExpression)}
          onClick={insertAdvancedExpression}
        >
          Try advanced Twig
        </button>
      )}
    </>
  );
}

function FieldStatus({ readOnly, restricted }: { readOnly?: boolean; restricted: boolean }) {
  const restrictedEditing = restricted && !readOnly;
  const label = readOnly ? 'Read-only' : restrictedEditing ? 'Editable with restricted Twig' : 'Editable';

  return (
    <span
      className={styles.status}
      data-locked={readOnly || undefined}
      data-restricted={restrictedEditing || undefined}
    >
      {label}
    </span>
  );
}

export default function TwigEditingIllustration({ example }: { example: Example }) {
  const admin = example === 'admin';
  const [templateAllowsAdvanced, setTemplateAllowsAdvanced] = useState(true);
  const [editorsCanUseAdvanced, setEditorsCanUseAdvanced] = useState(false);
  const resultId = useId();
  const subjectId = useId();
  const messageId = useId();
  const hintId = useId();
  const canUseAdvanced = templateAllowsAdvanced && (admin || editorsCanUseAdvanced);
  const subjectReadOnly = example === 'advanced-editor' && templateAllowsAdvanced && !editorsCanUseAdvanced;
  const restricted = !canUseAdvanced;
  const initialSubject = admin || example === 'advanced-editor' ? advancedSubject : restrictedSubject;
  const hints = fieldHints[example];
  const activeHint = !admin && !templateAllowsAdvanced ? 'templateOff' : canUseAdvanced ? 'advanced' : 'restricted';

  return (
    <figure className={styles.illustration} data-role={admin ? 'admin' : 'editor'} aria-label={exampleLabels[example]}>
      <figcaption className={styles.caption}>
        <span className={styles.roleIcon} aria-hidden="true" />
        <span>
          <strong>{admin ? 'Admin view' : 'Non-admin editor view'}</strong>
          <span className={styles.scope}>{admin ? 'Database notification template' : 'Same database notification template'}</span>
        </span>
      </figcaption>

      <div className={styles.frames}>
        <div className={styles.settings}>
          <TwigSetting
            on={templateAllowsAdvanced}
            label="Allow advanced Craft Twig"
            scope={admin ? 'On this template' : 'On this template (admin only in Craft)'}
            resultId={resultId}
            suggest={admin || !templateAllowsAdvanced}
            onToggle={() => setTemplateAllowsAdvanced(value => !value)}
          />
          {!admin && (
            <TwigSetting
              on={editorsCanUseAdvanced}
              label="Allow editors to use advanced Twig"
              scope="Admin setting in Freeform → Settings → General"
              note="Applies only when this template allows advanced Twig."
              resultId={resultId}
              suggest={!editorsCanUseAdvanced}
              onToggle={() => setEditorsCanUseAdvanced(value => !value)}
            />
          )}
        </div>

        <span className={styles.arrow} aria-hidden="true" />

        <div id={resultId} className={styles.field}>
          <div className={styles.fieldLabel}>
            <strong><label htmlFor={subjectId}>Subject</label></strong>
            <FieldStatus readOnly={subjectReadOnly} restricted={restricted} />
          </div>
          <TwigInput
            id={subjectId}
            hintId={hintId}
            initialValue={initialSubject}
            validate={restricted && !subjectReadOnly}
            readOnly={subjectReadOnly}
            example={example === 'basic-editor' ? { text: advancedExpression, buttonLabel: 'Try advanced Twig in Subject' } : undefined}
          />
          <div className={styles.messageBody}>
            <div className={styles.fieldLabel}>
              <strong><label htmlFor={messageId}>Message Body (HTML)</label></strong>
              <FieldStatus restricted={restricted} />
            </div>
            <TwigInput
              id={messageId}
              hintId={hintId}
              initialValue={initialMessages[example]}
              validate={restricted}
              multiline
              example={example === 'advanced-editor' ? undefined : { text: advancedMessageExample, buttonLabel: 'Try advanced Twig in Message Body' }}
            />
          </div>
          <div id={hintId} className={styles.stateStack} aria-live="polite">
            {Object.entries(hints).map(([mode, hint]) => (
              <p
                key={mode}
                className={mode === activeHint ? styles.fieldHint : `${styles.fieldHint} ${styles.layoutReserve}`}
                aria-hidden={mode !== activeHint || undefined}
              >
                {hint}
              </p>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}

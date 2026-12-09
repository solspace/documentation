import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import styles from './SelectPicker.module.css';

type Option = { label: string; value: string };

type Props = {
  label: string;
  choices: readonly Option[];
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  renderIcon?: (option: Option) => ReactNode;
  id?: string;
  name?: string;
  placeholder?: string;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
};

export default function SelectPicker({
  label, choices, value, onChange, onBlur, renderIcon, id: explicitId, name,
  placeholder, required, invalid, describedBy, disabled,
}: Props) {
  const generatedId = useId();
  const id = explicitId ?? generatedId;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const search = useRef({ text: '', time: 0 });
  const selectedIndex = choices.findIndex((option) => option.value === value);
  const selected = choices[selectedIndex];

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  useEffect(() => {
    if (!open || !list.current) return;
    const menu = list.current;
    const option = menu.children[activeIndex] as HTMLElement | undefined;
    if (!option) return;
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = option.offsetTop + option.offsetHeight - menu.clientHeight;
    }
  }, [activeIndex, open]);

  function choose(index: number) {
    const option = choices[index];
    if (!option) return;
    onChange(option.value);
    onBlur?.();
    setOpen(false);
    trigger.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Tab') {
      setOpen(false);
      return;
    }
    if (event.key === 'Escape') {
      if (open) event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (open) choose(activeIndex);
      else {
        setActiveIndex(Math.max(0, selectedIndex));
        setOpen(true);
      }
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      if (event.key === 'Home') setActiveIndex(0);
      else if (event.key === 'End') setActiveIndex(choices.length - 1);
      else {
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        const start = open ? activeIndex : selectedIndex;
        setActiveIndex(Math.max(0, Math.min(choices.length - 1, start + direction)));
      }
      setOpen(true);
      return;
    }
    if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      const now = Date.now();
      const text = (now - search.current.time < 600 ? search.current.text : '') + event.key.toLowerCase();
      search.current = { text, time: now };
      const start = open ? activeIndex : selectedIndex;
      const order = choices.map((_, index) => (Math.max(0, start) + index + 1) % choices.length);
      const match = order.find((index) => choices[index].label.toLowerCase().startsWith(text));
      if (match !== undefined) {
        setActiveIndex(match);
        setOpen(true);
      }
    }
  }

  return (
    <div
      className={styles.subjectPicker}
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          onBlur?.();
        }
      }}
    >
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
      <button
        className={styles.subjectTrigger}
        ref={trigger}
        id={id}
        type="button"
        role="combobox"
        aria-label={label}
        data-placeholder={!selected || (value === '' && placeholder !== undefined) || undefined}
        aria-required={required}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={`${id}-options`}
        aria-activedescendant={open ? `${id}-option-${activeIndex}` : undefined}
        disabled={disabled}
        onKeyDown={onKeyDown}
        onClick={() => {
          setActiveIndex(Math.max(0, selectedIndex));
          setOpen(!open);
        }}
      >
        {selected && renderIcon?.(selected)}
        <span>{selected?.label ?? placeholder ?? 'Please select...'}</span>
        <span className={styles.pickerChevron} aria-hidden="true" />
      </button>
      {open && (
        <div className={styles.subjectMenu} id={`${id}-options`} role="listbox" aria-label={label} ref={list}>
          {choices.map((option, index) => (
            <div
              className={styles.subjectOption}
              id={`${id}-option-${index}`}
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              data-active={index === activeIndex || undefined}
              onPointerMove={() => setActiveIndex(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
            >
              {renderIcon?.(option)}
              <span>{option.label}</span>
              {option.value === value && <span className={styles.subjectCheck} aria-hidden="true">✓</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import IconCopy from '@theme/Icon/Copy';
import IconSuccess from '@theme/Icon/Success';

export function PromptExplanation({ children }: { children: ReactNode }) {
  return (
    <div className="docs-prompt-explanation">
      <svg
        aria-hidden="true"
        className="docs-prompt-explanation__arrow"
        viewBox="0 0 16 28"
        preserveAspectRatio="none"
      >
        <path d="M1 0v20a4 4 0 0 0 4 4h9m-3-3 3 3-3 3" vectorEffect="non-scaling-stroke" />
      </svg>
      {children}
    </div>
  );
}

export default function ExamplePrompt({ children }: { children: ReactNode }) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (status !== 'copied') return;

    const timeout = window.setTimeout(() => setStatus('idle'), 1800);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function copyPrompt() {
    const text = bodyRef.current?.innerText.trim();
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <figure className="docs-example-prompt">
      <figcaption>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3 4.5 3.5 3.5L3 11.5M8.5 11.5H13" />
        </svg>
        <span>Example prompt</span>
      </figcaption>
      <div ref={bodyRef} className="docs-example-prompt__body">{children}</div>
      <button
        type="button"
        className="clean-btn docs-example-prompt__copy"
        aria-label="Copy prompt to clipboard"
        title={status === 'copied' ? 'Copied' : 'Copy prompt'}
        onClick={copyPrompt}
      >
        {status === 'copied' ? (
          <IconSuccess className="docs-example-prompt__copy-success" aria-hidden="true" />
        ) : (
          <IconCopy aria-hidden="true" />
        )}
      </button>
      <small role="status" className={status === 'failed' ? 'docs-example-prompt__copy-error' : 'sr-only'}>
        {status === 'copied' && 'Prompt copied.'}
        {status === 'failed' && 'Couldn’t copy the prompt. You can select and copy the text manually.'}
      </small>
    </figure>
  );
}

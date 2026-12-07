'use client';

import {useEffect, useState} from 'react';

/** Copies the text of the code box. It renders only once the page is interactive: without JavaScript it would do nothing. */
export default function CopyButton({text, label, done}: {text: string; label: string; done: string}) {
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setReady(true); }, []);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  if (!ready) return null;
  return <button type="button" className="copy" onClick={() => { navigator.clipboard.writeText(text).then(() => setCopied(true), () => {}); }}>
    <span role="status">{copied ? done : label}</span>
    <span className="k" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M5.5 5.5h7v7h-7zM3.5 10.5v-7h7"/></svg></span>
  </button>;
}

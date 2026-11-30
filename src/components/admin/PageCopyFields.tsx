'use client';

import { copyFieldLabel, copyFieldLimit, type PageCopyGroups } from '@/lib/page-copy';

export function PageCopyFields({ groups, copy }: { groups: PageCopyGroups; copy: Record<string, string> }) {
  return Object.entries(groups).map(([section, fields]) => (
    <details key={section} className="adm-copy-section">
      <summary>{section}</summary>
      {Object.entries(fields).map(([key, original]) => {
        const lines = original.split('\n').length;
        const attributes = { id: 'copy-' + key, name: 'copy-' + key, maxLength: copyFieldLimit(original), defaultValue: copy[key] ?? original };
        const label = copyFieldLabel(key);
        return <div className="adm-field" key={key}>
          <label htmlFor={attributes.id}>{label}</label>
          {lines > 1 && <small>Keep one item per line, {lines} items in total.</small>}
          {lines > 1 || original.length > 80
            ? <textarea {...attributes} rows={Math.min(8, Math.max(3, lines))} />
            : <input {...attributes} />}
          <button type="button" className="adm-copy-default" aria-label={'Use default for ' + label} onClick={event => {
            const field = event.currentTarget.parentElement?.querySelector('input, textarea');
            if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
              field.value = original;
              field.dispatchEvent(new Event('input', { bubbles: true }));
              field.focus();
            }
          }}>Use default</button>
        </div>;
      })}
    </details>
  ));
}

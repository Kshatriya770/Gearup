'use client';
import { useActionState } from 'react';
import { saveNavigation } from '@/app/admin/(panel)/website/navigation/actions';
import { navigationGroups, type NavigationContent } from '@/lib/navigation-content';

export function NavigationForm({ value }: { value: NavigationContent }) {
  const [state, action, pending] = useActionState(saveNavigation, null);
  return <form action={action}>
    <p className="adm-muted">Edit labels, positions and visibility for each menu. Lower positions come first. Destinations stay linked to existing pages; hiding a link does not unpublish the page.</p>
    {navigationGroups.map(group => <section className="adm-card adm-sec" key={group.key}>
      <h2>{group.title}</h2>
      {group.items.map((item, i) => {
        const entry = value[group.key].find(x => x.href === item.href)!;
        const prefix = `${group.key}-${i}`;
        return <div className="adm-grid" key={item.href} style={{ marginBottom: 16 }}>
          <label className="adm-field"><span>{item.label} label</span><input name={`${prefix}-label`} defaultValue={entry.label} required maxLength={28} /><small className="adm-muted">{item.href}</small></label>
          <label className="adm-field"><span>{item.label} position</span><input type="number" min={0} max={100} step={1} name={`${prefix}-order`} defaultValue={entry.order} required /></label>
          <label className="adm-check"><input type="checkbox" name={`${prefix}-visible`} defaultChecked={entry.visible} /> Show {item.label}</label>
        </div>;
      })}
    </section>)}
    <div className="adm-savebar">{state && <p role="status" className={state.ok ? 'adm-ok' : 'adm-err'}>{state.message}</p>}<button className="adm-btn adm-btn-red" disabled={pending}>{pending ? 'Saving…' : 'Save menus'}</button></div>
  </form>;
}

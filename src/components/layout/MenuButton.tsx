'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import type { NavItem } from '@/lib/navigation';
import { Icon } from '@/components/ui/Icon';

export function MenuButton({ links }: { links: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <div className="mobile-menu" onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        button.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button ref={button} className="burger" aria-label="Menu" aria-expanded={open} aria-controls="mobile-menu-links" onClick={() => setOpen(!open)}>
        <Icon name="menu" />
      </button>
      <nav className="mnav" id="mobile-menu-links" aria-label="Mobile menu" data-open={open}>
        {links.map(link => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}
      </nav>
    </div>
  );
}

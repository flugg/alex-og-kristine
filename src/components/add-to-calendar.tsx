"use client";

import { useEffect, useId, useRef, useState } from "react";
import { googleCalendarUrl, outlookCalendarUrl } from "@/lib/save-the-date";

const OPTIONS = [
  { label: "Apple / iPhone", href: "/save-the-date.ics", external: false },
  { label: "Google", href: googleCalendarUrl(), external: true },
  { label: "Outlook.com", href: outlookCalendarUrl("outlook.live.com"), external: true },
  { label: "Office 365", href: outlookCalendarUrl("outlook.office.com"), external: true },
  { label: "Annen kalender (.ics)", href: "/save-the-date.ics", external: false, download: true },
];

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="3.5" y="5" width="17" height="15.5" rx="1.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" strokeLinecap="round" />
      <path d="M12 12.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function AddToCalendar() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="group relative flex items-center gap-2.5 overflow-hidden border border-[#b8955a] bg-[#fdfbf7]/70 px-6 py-3 text-xs font-medium uppercase tracking-[0.3em] text-[#8a6a35] backdrop-blur-sm transition-colors hover:bg-[#b8955a] hover:text-[#fdfbf7] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b8955a] sm:text-sm"
      >
        <CalendarIcon />
        Legg til i kalender
      </button>

      {open && (
        <ul
          id={menuId}
          className="absolute bottom-full left-1/2 z-20 mb-3 w-60 -translate-x-1/2 border border-[#b8955a]/60 bg-[#fdfbf7] py-2 text-left shadow-[0_12px_40px_-12px_rgba(138,106,53,0.35)]"
        >
          {OPTIONS.map((o) => (
            <li key={o.label}>
              <a
                href={o.href}
                {...(o.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                {...(o.download ? { download: "alex-og-kristine.ics" } : {})}
                onClick={() => setOpen(false)}
                className="block px-5 py-2.5 text-lg text-[#2b2620] transition-colors hover:bg-[#f3ead8] focus-visible:bg-[#f3ead8] focus-visible:outline-none"
              >
                {o.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

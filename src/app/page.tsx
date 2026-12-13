import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";
import type { CSSProperties } from "react";
import { AddToCalendar } from "@/components/add-to-calendar";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Ingensteds%2C+Brenneriveien+9%2C+0182+Oslo";

const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

/** Deterministic pseudo-random so server and client render identically. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seeded(20270807);

// Sparkles stay out of the central text area
const SPARKLES: { x: number; y: number; size: number; dur: number; delay: number; o: number }[] =
  [];
while (SPARKLES.length < 26) {
  const x = rand() * 100;
  const y = rand() * 100;
  if (((x - 50) / 34) ** 2 + ((y - 50) / 40) ** 2 < 1) continue;
  SPARKLES.push({
    x,
    y,
    size: 8 + rand() * 16,
    dur: 3 + rand() * 4,
    delay: -rand() * 7,
    o: 0.55 + rand() * 0.45,
  });
}

const RAYS = Array.from({ length: 120 }, (_, i) => i * 3);

function GoldRays() {
  return (
    <div
      aria-hidden
      className="std-rays pointer-events-none absolute left-1/2 top-1/2 size-[120vmax] -translate-x-1/2 -translate-y-1/2"
    >
      <svg viewBox="-100 -100 200 200" className="size-full">
        <defs>
          <linearGradient id="ray-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c9a96a" />
            <stop offset="50%" stopColor="#ecd8a4" />
            <stop offset="100%" stopColor="#a8864d" />
          </linearGradient>
        </defs>
        <g stroke="#c9a96a" strokeWidth="0.1" strokeLinecap="round" opacity="0.5">
          {RAYS.map((deg) => (
            <line
              key={deg}
              x1="0"
              y1={deg % 6 === 0 ? -47 : -50}
              x2="0"
              y2={deg % 6 === 0 ? -100 : -74}
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
        <g fill="none" stroke="url(#ray-gold)" strokeWidth="0.12" opacity="0.6">
          <circle r="43" />
          <circle r="44.2" strokeWidth="0.06" />
        </g>
      </svg>
    </div>
  );
}

function Sparkles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="sparkle-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f7e7b4" />
            <stop offset="50%" stopColor="#c9a96a" />
            <stop offset="100%" stopColor="#8a6a35" />
          </linearGradient>
        </defs>
      </svg>
      {SPARKLES.map((s, i) => (
        <svg
          key={i}
          viewBox="-10 -10 20 20"
          className="std-sparkle"
          style={
            {
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              "--dur": `${s.dur}s`,
              "--delay": `${s.delay}s`,
              "--o": s.o,
            } as CSSProperties
          }
        >
          <path
            d="M0-10C.6-2.4 2.4-.6 10 0 2.4.6.6 2.4 0 10-.6 2.4-2.4.6-10 0-2.4-.6-.6-2.4 0-10Z"
            fill="url(#sparkle-gold)"
          />
        </svg>
      ))}
    </div>
  );
}

function Corner({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute size-6 border-[#b8955a] sm:size-10 ${className}`}
    />
  );
}

const nameSize =
  "text-[clamp(3rem,min(18vw,10svh),5.5rem)] sm:text-[clamp(3rem,min(11.5vw,15svh),10.5rem)]";

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <main
      className={`${serif.className} relative flex h-svh min-h-[34rem] items-center justify-center overflow-hidden bg-[#fdfbf7] text-[#2b2620]`}
    >
      {/* Soft warm light from the centre */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#fffdf8_0%,#fbf6ec_55%,#f3ead8_100%)]" />
      <GoldRays />
      <Sparkles />
      {/* Light sheen that sweeps across the card */}
      <div className="std-sheen pointer-events-none absolute inset-0" />

      {/* Stationery frame */}
      <div className="pointer-events-none absolute inset-3 border border-[#b8955a]/40 sm:inset-6">
        <Corner className="-left-px -top-px border-l-2 border-t-2" />
        <Corner className="-right-px -top-px border-r-2 border-t-2" />
        <Corner className="-bottom-px -left-px border-b-2 border-l-2" />
        <Corner className="-bottom-px -right-px border-b-2 border-r-2" />
      </div>
      <div className="pointer-events-none absolute inset-5 border border-[#b8955a]/20 sm:inset-9" />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <p
          className="std-rise std-gold-text px-2 pb-[0.1em] text-[clamp(2rem,min(10vw,7svh),5rem)] font-normal italic leading-[1.05]"
          style={delay(200)}
        >
          Save the Date
        </p>

        <h1 className="mt-[1.5svh] flex flex-col items-center font-light leading-[0.95] tracking-tight sm:flex-row sm:items-baseline">
          <span className={`std-rise ${nameSize}`} style={delay(600)}>
            Alex
          </span>
          <span
            className={`std-rise std-gold-text font-normal italic sm:mx-[0.18em] ${nameSize}`}
            style={delay(850)}
          >
            &amp;
          </span>
          <span className={`std-rise ${nameSize}`} style={delay(1100)}>
            Kristine
          </span>
        </h1>

        <div className="mt-[4svh] flex items-center gap-4" aria-hidden>
          <span className="std-line std-gold-bg h-px w-16 origin-right sm:w-28" style={delay(1400)} />
          <span className="std-rise size-1.5 rotate-45 bg-[#b8955a]" style={delay(1600)} />
          <span className="std-line std-gold-bg h-px w-16 origin-left sm:w-28" style={delay(1400)} />
        </div>

        <p
          className="std-rise mt-[3.5svh] text-[clamp(1.75rem,min(6vw,6svh),3.5rem)] font-light lining-nums tabular-nums tracking-[0.3em]"
          style={delay(1700)}
        >
          <time dateTime="2027-08-07" aria-label="7. august 2027">
            07<span className="text-[#b8955a]">.</span>08<span className="text-[#b8955a]">.</span>27
          </time>
        </p>

        <div className="std-rise mt-[3svh] flex flex-col items-center gap-1" style={delay(2000)}>
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.4em] text-[#a8864d] sm:text-xs">
            Festen holdes på
          </p>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center"
          >
            <span className="text-[clamp(1.25rem,min(3.5vw,3.5svh),1.75rem)] font-medium">
              Ingensteds
            </span>
            <span className="text-base text-[#2b2620]/70 underline decoration-[#b8955a]/40 underline-offset-4 transition-colors group-hover:decoration-[#b8955a] sm:text-lg">
              Brenneriveien 9, 0182 Oslo
            </span>
          </a>
        </div>

        <p
          className="std-rise mt-[3svh] max-w-md text-balance text-lg italic leading-snug text-[#2b2620]/65 sm:text-xl"
          style={delay(2300)}
        >
          Mer informasjon kommer på denne siden etter hvert – vi gir beskjed!
        </p>

        <div className="std-rise mt-[3.5svh]" style={delay(2500)}>
          <AddToCalendar />
        </div>

        {session?.user && (
          <Link
            href="/rsvp"
            className="std-rise mt-[2.5svh] border-b border-[#b8955a]/50 pb-1 text-xs uppercase tracking-[0.3em] text-[#a8864d] transition-opacity hover:opacity-70"
            style={delay(2700)}
          >
            Gå til RSVP
          </Link>
        )}
      </div>
    </main>
  );
}

import { useEffect, useMemo, useRef } from 'react';

const MIN_BASE_ITEMS = 6;
const PIXELS_PER_FRAME = 0.65;

function buildMarqueeItems(items) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const repeats = Math.max(1, Math.ceil(MIN_BASE_ITEMS / items.length));
  const base = Array.from({ length: repeats }, () => items).flat();
  return [...base, ...base];
}

export default function UlasanMarquee({ items = [] }) {
  const trackRef = useRef(null);
  const pausedRef = useRef(false);
  const marqueeItems = useMemo(() => buildMarqueeItems(items), [items]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || marqueeItems.length === 0) return undefined;

    let rafId;
    let offset = 0;

    const step = () => {
      if (!pausedRef.current) {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          offset -= PIXELS_PER_FRAME;
          if (Math.abs(offset) >= halfWidth) offset = 0;
          track.style.transform = `translate3d(${offset}px, 0, 0)`;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [marqueeItems.length]);

  if (marqueeItems.length === 0) return null;

  const baseCount = marqueeItems.length / 2;

  return (
    <div
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      className="relative w-full overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"
      role="region"
      aria-label="Daftar ulasan pelanggan"
    >
      <div
        ref={trackRef}
        className="flex w-max flex-nowrap items-stretch gap-5 will-change-transform"
        style={{ width: 'max-content' }}
      >
        {marqueeItems.map((item, idx) => (
          <article
            key={`${item.id || 'ulasan'}-${idx}`}
            className="flex min-h-[200px] w-[320px] shrink-0 flex-col justify-between gap-6 rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-6 sm:w-[360px]"
            aria-hidden={idx >= baseCount ? 'true' : undefined}
          >
            <blockquote className="text-base leading-snug">“{item.quote}”</blockquote>
            <div className="mt-auto flex items-center gap-3">
              <span
                className="inline-grid h-9 w-9 flex-none place-items-center rounded-full border border-hairline bg-canvas font-mono text-xs font-medium tracking-tight"
                aria-hidden="true"
              >
                {item.initials}
              </span>
              <div>
                <p className="text-[0.9375rem] font-medium leading-snug">{item.name}</p>
                <p className="mt-0.5 text-xs leading-snug text-quiet">{item.service}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

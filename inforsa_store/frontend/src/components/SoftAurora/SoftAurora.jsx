import { useEffect, useRef, useState } from 'react';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function SoftAurora({
  bandHeight = 0.18,
  bandSpread = 0.45,
  color1 = '#F1CC01',
  color2 = '#444BA3',
  opacity = 0.35,
  lightMode = false,
  enableMouseInteraction = true,
  mouseInfluence = 0.25,
  reducedMotion: reducedMotionProp,
}) {
  const ref = useRef(null);
  const [drift, setDrift] = useState(0);
  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const onChange = () => setPrefersReduced(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const reducedMotion = reducedMotionProp ?? prefersReduced;

  useEffect(() => {
    const node = ref.current;
    if (!node || !enableMouseInteraction || reducedMotion) return undefined;

    const onMove = (event) => {
      const rect = node.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(rect.width, 1);
      const y = (event.clientY - rect.top) / Math.max(rect.height, 1);
      const strength = clamp((Math.min(x, y) - 0.15) * mouseInfluence, 0, 1);
      setDrift(strength);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [enableMouseInteraction, mouseInfluence, reducedMotion]);

  const spread = clamp(bandSpread, 0, 1);
  const color1Mix = lightMode ? `color-mix(in srgb, ${color1} 38%, #fafaf8)` : color1;
  const color2Mix = lightMode ? `color-mix(in srgb, ${color2} 36%, #fafaf8)` : color2;
  const height = `calc(${clamp(bandHeight, 0.05, 0.4)} * 100svh)`;

  return (
    <div
      ref={ref}
      className="aurora"
      style={{
        height,
        opacity: reducedMotion ? opacity : opacity * (1 - drift * 0.25),
      }}
      aria-hidden="true"
    >
      <div
        className="aurora-band"
        style={{
          backgroundImage: `radial-gradient(46% 60% at 22% 78%, ${color1Mix} 0%, transparent 70%), radial-gradient(50% 66% at 74% 78%, ${color2Mix} 0%, transparent 72%), radial-gradient(40% 46% at 50% 96%, color-mix(in srgb, ${color1} 55%, ${color2}) 0%, transparent 74%)`,
          backgroundSize: `${38 + spread * 26}% ${46 + spread * 20}%`,
          backgroundPosition: '22% 78%, 74% 78%, 50% 96%',
          filter: `blur(${reducedMotion ? 24 : 42}px) saturate(${reducedMotion ? 100 : 120}%)`,
        }}
      />
    </div>
  );
}

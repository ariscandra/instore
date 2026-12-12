import { useEffect, useId, useState } from 'react';
import { cn } from '../lib/utils';

const SOURCE = '/logo-inforsa-store.jpg';
const BLACK_CUTOFF = 20;
const EDGE_SOFTNESS = 52;
const ICON_CROP_RATIO = 0.34;
const cache = new Map();

function processLogo(variant) {
  if (cache.has(variant)) return cache.get(variant);

  const job = new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      try {
        const width = image.naturalWidth || image.width;
        const height = image.naturalHeight || image.height;
        if (!width || !height) {
          reject(new Error('BrandLogo: empty image'));
          return;
        }

        const full = document.createElement('canvas');
        full.width = width;
        full.height = height;
        const fullCtx = full.getContext('2d', { willReadFrequently: true });
        fullCtx.drawImage(image, 0, 0, width, height);
        const pixels = fullCtx.getImageData(0, 0, width, height);
        const data = pixels.data;

        let minX = width;
        let minY = height;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const index = (y * width + x) * 4;
            const r = data[index];
            const g = data[index + 1];
            const b = data[index + 2];
            const light = Math.max(r, g, b);

            if (light <= BLACK_CUTOFF) {
              data[index + 3] = 0;
              continue;
            }
            if (light < EDGE_SOFTNESS) {
              const ramp = (light - BLACK_CUTOFF) / (EDGE_SOFTNESS - BLACK_CUTOFF);
              data[index + 3] = Math.round(Math.min(255, data[index + 3] * ramp));
            }

            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }

        if (maxX < minX || maxY < minY) {
          reject(new Error('BrandLogo: no visible pixels'));
          return;
        }

        fullCtx.putImageData(pixels, 0, 0);

        const pad = Math.max(2, Math.round((maxY - minY) * 0.03));
        const left = Math.max(0, minX - pad);
        const top = Math.max(0, minY - pad);
        const right = Math.min(width, maxX + 1 + pad);
        const bottom = Math.min(height, maxY + 1 + pad);
        const fullWidth = right - left;
        const cropWidth =
          variant === 'icon' ? Math.max(1, Math.round(fullWidth * ICON_CROP_RATIO)) : fullWidth;

        const output = document.createElement('canvas');
        output.width = cropWidth;
        output.height = bottom - top;
        const outputCtx = output.getContext('2d');
        outputCtx.drawImage(full, left, top, cropWidth, bottom - top, 0, 0, cropWidth, bottom - top);

        resolve(output.toDataURL('image/png'));
      } catch (error) {
        reject(error instanceof Error ? error : new Error('BrandLogo: canvas failed'));
      }
    };
    image.onerror = () => reject(new Error('BrandLogo: image failed to load'));
    image.src = SOURCE;
  });

  cache.set(variant, job);
  return job;
}

function useProcessedLogo(variant) {
  const [state, setState] = useState({ src: '', failed: false });

  useEffect(() => {
    let alive = true;
    processLogo(variant)
      .then((src) => {
        if (alive) setState({ src, failed: false });
      })
      .catch(() => {
        if (alive) setState({ src: '', failed: true });
      });
    return () => {
      alive = false;
    };
  }, [variant]);

  return state;
}

function FallbackLogo({ variant, alt = 'INFORSA STORE' }) {
  const icon = variant === 'icon';
  const maskId = `brand-logo-mask-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      viewBox={icon ? '0 0 110 100' : '0 0 320 100'}
      className="h-full w-auto object-contain dark:brightness-110"
      role="img"
      aria-label={alt}
    >
      <g transform={icon ? 'translate(8 0)' : undefined}>
        <path
          d="M22 16h10M27 16v66"
          stroke="#FACC15"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
        />
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <rect width="320" height="100" fill="#ffffff" />
          <rect x="26" y="36" width="70" height="7" fill="#000000" />
          <rect x="30" y="53" width="66" height="7" fill="#000000" />
        </mask>
        <path
          d="M30 24h64L88 70H38Z"
          fill="#434E9E"
          mask={`url(#${maskId})`}
        />
        <circle cx="45" cy="82" r="6" fill="#434E9E" />
        <circle cx="76" cy="82" r="6" fill="#434E9E" />
      </g>
      {icon ? null : (
        <>
          <text
            x="106"
            y="46"
            fill="#FACC15"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="40"
            fontWeight="800"
            letterSpacing="-1.5"
          >
            INFORSA
          </text>
          <text
            x="106"
            y="84"
            fill="#434E9E"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="44"
            fontWeight="800"
            letterSpacing="-1.5"
          >
            STORE
          </text>
        </>
      )}
    </svg>
  );
}

export default function BrandLogo({ variant = 'full', className = '', alt = 'INFORSA STORE' }) {
  const { src, failed } = useProcessedLogo(variant);
  const icon = variant === 'icon';

  return (
    <span className={cn('flex w-fit items-center justify-center', className)}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          width={icon ? 100 : 300}
          height={100}
          className="h-full w-auto max-w-none object-contain dark:brightness-110"
          draggable={false}
        />
      ) : (
        <FallbackLogo variant={icon ? 'icon' : 'full'} alt={alt} />
      )}
    </span>
  );
}

import { useId } from 'react';
import { cn } from '@/lib/utils';

interface PawPalLogoProps {
  size?: number;
  className?: string;
}

/**
 * Vector emblem for PawPal matching the Chrome extension icon.
 */
export function PawPalLogo({ size = 40, className }: PawPalLogoProps) {
  const uid = useId();
  const bgId = `pawpal-bg-${uid}`;
  const glowId = `pawpal-glow-${uid}`;
  const padId = `pawpal-pad-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      fill="none"
      className={cn('shrink-0 select-none', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="16" y1="10" x2="114" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFB26B" />
          <stop offset="50%" stopColor="#FF7F38" />
          <stop offset="100%" stopColor="#E85912" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={padId} x1="64" y1="28" x2="64" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFF2E6" />
        </linearGradient>
      </defs>

      <rect x="4" y="4" width="120" height="120" rx="32" fill={`url(#${bgId})`} />
      <rect x="4" y="4" width="120" height="120" rx="32" fill={`url(#${glowId})`} />
      <rect x="5" y="5" width="118" height="118" rx="31" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="2" />

      <path
        d="M99 20 C99.7 24.4 101.6 26.3 106 27 C101.6 27.7 99.7 29.6 99 34 C98.3 29.6 96.4 27.7 92 27 C96.4 26.3 98.3 24.4 99 20 Z"
        fill="#FFF5D6"
        fillOpacity="0.95"
      />

      <ellipse cx="34" cy="52" rx="8.2" ry="10.5" transform="rotate(-20 34 52)" fill={`url(#${padId})`} />
      <ellipse cx="52.5" cy="38" rx="8.5" ry="11.2" transform="rotate(-7 52.5 38)" fill={`url(#${padId})`} />
      <ellipse cx="75.5" cy="38" rx="8.5" ry="11.2" transform="rotate(7 75.5 38)" fill={`url(#${padId})`} />
      <ellipse cx="94" cy="52" rx="8.2" ry="10.5" transform="rotate(20 94 52)" fill={`url(#${padId})`} />

      <path
        d="M64 56 C74.5 56 87 66.5 87 78.5 C87 89.5 77 95 68 92 C65.4 91.1 62.6 91.1 60 92 C51 95 41 89.5 41 78.5 C41 66.5 53.5 56 64 56 Z"
        fill={`url(#${padId})`}
      />

      <path
        d="M64 81.5 C64 81.5 57.5 77.2 57.5 73 C57.5 70.9 59.1 69.5 61 69.5 C62.3 69.5 63.4 70.2 64 71.2 C64.6 70.2 65.7 69.5 67 69.5 C68.9 69.5 70.5 70.9 70.5 73 C70.5 77.2 64 81.5 64 81.5 Z"
        fill="#FF7F38"
        fillOpacity="0.9"
      />
    </svg>
  );
}

import React from 'react';

interface IconProps {
  className?: string;
}

export function SuitBlazerIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M8.5 3.5L12 10.5L15.5 3.5" />
      <path d="M8.5 3.5L4 6.5L2.5 14L6 15.5L6.5 20.5H17.5L18 15.5L21.5 14L20 6.5L15.5 3.5" />
      <path d="M12 10.5V20.5" />
      <path d="M8.5 14H10" />
      <path d="M14 14H15.5" />
    </svg>
  );
}

export function DressShirtIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 3.5L12 7L15 3.5" />
      <path d="M9 3.5L4.5 6L2.5 11.5L6 13V20.5H18V13L21.5 11.5L19.5 6L15 3.5" />
      <path d="M12 7V20.5" />
      <circle cx="12" cy="11.5" r="0.6" fill="currentColor" />
      <circle cx="12" cy="15.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function SilkTieIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9.5 3.5H14.5L13.5 7.5H10.5L9.5 3.5Z" />
      <path d="M10.5 7.5L8.5 17L12 21L15.5 17L13.5 7.5" />
      <path d="M10 13.5L13.8 11.5" />
    </svg>
  );
}

export function TailoredTrousersIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6.5 3.5H17.5L18.5 20.5H13.5L12 11.5L10.5 20.5H5.5L6.5 3.5Z" />
      <path d="M6.3 7H17.7" />
      <path d="M12 3.5V7" />
    </svg>
  );
}

export function OxfordShoeIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3.5 15.5V9.5L8.5 10.5L11.5 12.5C13.5 13.3 16.5 13.5 19.5 14.3C20.5 14.6 21 15.3 21 16.5H3.5V15.5Z" />
      <path d="M3.5 16.5V18.5H8.5V17.5H11V18.5H20.5V16.5" />
      <path d="M11 12.2L12.5 10.8" />
      <path d="M13 13L14.2 11.6" />
    </svg>
  );
}

export function AtelierCrownIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3.5 17.5L5.5 7.5L9.8 11.5L12 5.5L14.2 11.5L18.5 7.5L20.5 17.5H3.5Z" />
      <path d="M5 20H19" />
    </svg>
  );
}

export const STAMP_CLOTHING_MOTIFS = [
  { label: 'Tailored Blazer', Icon: SuitBlazerIcon },
  { label: 'Egyptian Cotton Shirt', Icon: DressShirtIcon },
  { label: 'Silk Necktie', Icon: SilkTieIcon },
  { label: 'Pressed Trousers', Icon: TailoredTrousersIcon },
  { label: 'Leather Oxford', Icon: OxfordShoeIcon },
  { label: 'Bespoke Privilege', Icon: AtelierCrownIcon },
] as const;

export function YosMonogram({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeOpacity="0.65"
      />
      <path
        d="M12 12L20 21.5L28 12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path d="M20 21.5V29" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
      <circle cx="20" cy="11" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function OfficialInstagramLogo({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="5.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="4.3" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function OfficialWhatsAppLogo({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.8 14.01c-.24.68-1.42 1.31-1.95 1.39-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.29.3-.12.59.17.29.75 1.24 1.61 2 1.11.99 2.04 1.3 2.33 1.44.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.7-.17 1.38Z" />
    </svg>
  );
}

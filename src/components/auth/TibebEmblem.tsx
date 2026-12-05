import React from 'react';

/**
 * Exact TibebEmblem from Navbar.tsx
 * Used as the definitive brand emblem for Amana.
 */
export const TibebEmblem: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => (
  <svg
    viewBox="0 0 44 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="22"
      y="3"
      width="26.87"
      height="26.87"
      rx="4"
      transform="rotate(45 22 3)"
      stroke="currentColor"
      strokeWidth="1.5"
      className="text-current opacity-70"
    />
    <path
      d="M22 9L26.5 17.5L35 22L26.5 26.5L22 35L17.5 26.5L9 22L17.5 17.5L22 9Z"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="currentColor"
      className="text-current opacity-40"
    />
    <circle cx="22" cy="22" r="4" fill="currentColor" className="text-current" />
  </svg>
);

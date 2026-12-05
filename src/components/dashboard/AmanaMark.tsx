// import type { SVGProps } from "react";

// /**
//  * The Amana mark: a rounded diamond with a glowing dot, as on the landing page.
//  * Drawn on a 32px grid and coloured with currentColor, so the ink lives in CSS (.dash2-mark).
//  * The glow is stacked flat halos rather than a blur filter, so it stays crisp at 34px and 40px.
//  */
// export function AmanaMark(props: SVGProps<SVGSVGElement>) {
//   return (
//     <svg
//       viewBox="0 0 32 32"
//       width={34}
//       height={34}
//       fill="none"
//       shapeRendering="geometricPrecision"
//       aria-hidden="true"
//       focusable="false"
//       {...props}
//     >
//       {/* the diamond: a rotated rounded square, faint fill, softer ring */}
//       <rect
//         x="5"
//         y="5"
//         width="22"
//         height="22"
//         rx="4"
//         transform="rotate(45 16 16)"
//         fill="currentColor"
//         fillOpacity="0.1"
//         stroke="currentColor"
//         strokeOpacity="0.55"
//         strokeWidth="1.5"
//       />
//       {/* the glow */}
//       <circle cx="16" cy="16" r="8" fill="currentColor" fillOpacity="0.07" />
//       <circle cx="16" cy="16" r="5.5" fill="currentColor" fillOpacity="0.14" />
//       {/* the dot */}
//       <circle cx="16" cy="16" r="2.75" fill="currentColor" />
//     </svg>
//   );
// }

// export default AmanaMark;
import React from 'react';

/**
 * Exact TibebEmblem from Navbar.tsx
 * Used as the definitive brand emblem for Amana.
 */
export const AmanaMark: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => (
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

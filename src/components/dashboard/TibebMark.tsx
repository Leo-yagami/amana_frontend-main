// src/components/dashboard/TibebMark.tsx
import type { SVGProps } from "react";

/**
 * The rail's logo mark: a Tibeb diamond lattice drawn for 24px.
 *
 * Why it isn't the auth-page emblem: that artwork is built to be seen large. Shrunk to 20px its
 * fine detail turns to mush and its edges land between pixels. This one is drawn on the 24px
 * grid (every vertex is an integer, 1:1 at its native size), keeps every counter at least 2px
 * wide, and uses a single colour (currentColor) so it reads the same on any tile.
 *
 * Four outlined diamonds around one solid diamond, each separated by a 1px gap: the classic
 * woven-border lattice reduced to its essentials.
 */
export function TibebMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="currentColor"
      fillRule="evenodd"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {/* north, south, west, east: outlined diamonds (outer radius 4, hole radius 2) */}
      <path d="M12 0 16 4 12 8 8 4Z M12 2 14 4 12 6 10 4Z" />
      <path d="M12 16 16 20 12 24 8 20Z M12 18 14 20 12 22 10 20Z" />
      <path d="M0 12 4 8 8 12 4 16Z M2 12 4 10 6 12 4 14Z" />
      <path d="M16 12 20 8 24 12 20 16Z M18 12 20 10 22 12 20 14Z" />
      {/* centre: solid diamond (radius 3), 1px clear of its neighbours */}
      <path d="M12 9 15 12 12 15 9 12Z" />
    </svg>
  );
}

export default TibebMark;
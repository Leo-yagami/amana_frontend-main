import React, { useState } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// 1. CURATED AWWWARDS EDITORIAL PHOTOGRAPHY MANIFEST (Zero Charity Clichés)
//    Focused on Chiaroscuro portraiture, East African highlands, tactile hands,
//    warm architectural earth, and dignified human presence.
// ─────────────────────────────────────────────────────────────────────────────
// export const EDITORIAL_ASSETS = {
//   hero: {
//     // Intimate, warm golden-hour portrait with deep shadows & rich skin tones
//     primaryPortrait:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1542810634-71277d95dcbb-Ykoe7uqAkH6FFJqO5XInK39wLFQq5x.jpg",
//     // Tactile close-up of hands / grain / warm earth stewardship
//     secondaryDetail:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1509198397868-475647b2a1e5-cl0SCOBeyzE39q6QOA8tKCwGBylvGz.jpg",
//     // Sunlit East African highland horizon
//     highlandAtmosphere:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1516026672322-bc52d61a55d5-jl7x0f1V7ClaZ9GD0IssTYaMpwcjEt.jpg",
//   },
//   navChapters: [
//     // I. Home — Golden hour highland light & architecture
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1516026672322-bc52d61a55d5-jl7x0f1V7ClaZ9GD0IssTYaMpwcjEt.jpg",
//     // II. Events — Tactile harvest & community gathering
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1509198397868-475647b2a1e5-cl0SCOBeyzE39q6QOA8tKCwGBylvGz.jpg",
//     // III. About — High-dignity studio-lit portrait
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
//     // IV. Contact — Ethiopian highland terrain & morning mist
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1547471080-7cc2caa01a7e-MJNl5nAFqViyD2FMUwE3smjcMGFVHs.jpg",
//   ],
//   about: {
//     // Dignified maternal portrait in natural directional light
//     matriarchPortrait:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1507152832244-10d45c7eda57-aeSoMK0YuJnsRTwoPtRDXME9O1PKir.jpg",
//     // Secondary architectural/water texture plate
//     waterTexture:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1518709268805-4e9042af9f23-IN2RbMN8Bfo2ERsONsZmzKtSXD7qk1.jpg",
//   },
//   whoWeServe: {
//     // 01. Orphaned Youth — Warm, hopeful close-up portrait
//     orphan:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1534528741775-53994a69daeb-1DhaQyJFoU1PfwnSvR6ZCCqA2INA6U.jpg",
//     // 02. Single Mothers — Strong, dignified maternal portrait
//     singleMother:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
//     // 03. Disability & Chronic Care — Gentle human connection & care
//     disability:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1544005313-94ddf0286df2-BVESAhWxR6TdrXbnrpbJl0lFbcBMMA.jpg",
//     // 04. Elderly Care — Wise, weathered, deeply dignified elder portrait
//     elderly:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1506794778202-cad84cf45f1d-B2iwaadVOWH8ObJJ520uTVh3sQe6WN.jpg",
//   },
//   campaigns: [
//     // Clean Water & Boreholes — Sunlit water & highland earth
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1518709268805-4e9042af9f23-IN2RbMN8Bfo2ERsONsZmzKtSXD7qk1.jpg",
//     // Education & Books — Quiet study & warm architectural light
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1509198397868-475647b2a1e5-cl0SCOBeyzE39q6QOA8tKCwGBylvGz.jpg",
//     // Emergency Relief & Harvest — Highland landscape at dusk
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1547471080-7cc2caa01a7e-MJNl5nAFqViyD2FMUwE3smjcMGFVHs.jpg",
//   ],
//   partners: [
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1516026672322-bc52d61a55d5-jl7x0f1V7ClaZ9GD0IssTYaMpwcjEt.jpg",
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1509198397868-475647b2a1e5-cl0SCOBeyzE39q6QOA8tKCwGBylvGz.jpg",
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1547471080-7cc2caa01a7e-MJNl5nAFqViyD2FMUwE3smjcMGFVHs.jpg",
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1518709268805-4e9042af9f23-IN2RbMN8Bfo2ERsONsZmzKtSXD7qk1.jpg",
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
//     "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1507152832244-10d45c7eda57-aeSoMK0YuJnsRTwoPtRDXME9O1PKir.jpg",
//   ],
// } as const;

export const EDITORIAL_ASSETS = {
  hero: {
    // High-dignity natural-light portrait of an elder woman in traditional highland attire
    primaryPortrait:
      // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1544717305-2782549b5136-Y0wYm4nibuSbtnCM86bMqhW5sxgvZN.jpg",
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/hero/hero-primary-portrait-XCOaLkFObwnNVjaMHY8eaHyW4JT32o.jpg",
    // Joel Muniz documentary close-up of volunteers packing food & grain relief parcels
    // // Tactile hands sharing harvested grain / community support in Addis Ababa
    secondaryDetail:
      // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1593113598332-cd288d649433-AGWS6F4TGhxe74RPoIos10BNIMUQxq.jpg",
            "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/hero/hero-secondary-detail-CquDHgwDzuITo8YEDMNHpElioj9ykM.jpg",
    // Misty green highland mountain ridges
    // Sunlit East African highland horizon / morning mist
    highlandAtmosphere:
      // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1516026672322-bc52d61a55d5-jl7x0f1V7ClaZ9GD0IssTYaMpwcjEt.jpg",
            "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1464822759023-fed622ff2c3b-v10G2IV9kwvKWFnl2xwptg1TZdka6C.jpg",
  },
  navChapters: [
    // I. Home — Morning light over Addis Ababa highland terrain
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1516026672322-bc52d61a55d5-jl7x0f1V7ClaZ9GD0IssTYaMpwcjEt.jpg",
    // II. Events — Community food and grain distribution
    // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1593113598332-cd288d649433-AGWS6F4TGhxe74RPoIos10BNIMUQxq.jpg",
    // III. About — Dignified elder portrait representing neighborhood stewardship
    // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1544717305-2782549b5136-Y0wYm4nibuSbtnCM86bMqhW5sxgvZN.jpg",
        // II. Events — Community food distribution boxes on the ground (Unique to Chapter II)
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1593113630400-ea4288922497-chDsyDJry3duaUTBIMhJGNwxe0WrW4.jpg",
    // III. About — Cupped hands stewardship close-up (Unique to Chapter III)
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1532629345422-7515f3d16bb6-UHj7zG0vEjVjVMxdx4a0s4YriEHzW9.jpg",
    // IV. Contact — Sunlit East African plains & morning mist (Unique to Chapter IV)
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1547471080-7cc2caa01a7e-MJNl5nAFqViyD2FMUwE3smjcMGFVHs.jpg",
  ],
  about: {
    // Warm, dignified maternal portrait in natural directional light
    matriarchPortrait:
      // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
            "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1507152832244-10d45c7eda57-aeSoMK0YuJnsRTwoPtRDXME9O1PKir.jpg",
    // Clean water / spring texture plate
    waterTexture:
      "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1518709268805-4e9042af9f23-IN2RbMN8Bfo2ERsONsZmzKtSXD7qk1.jpg",
  },
  whoWeServe: {
    // 01. Orphaned Youth — Hopeful, warm portrait
    orphan:
      // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1534528741775-53994a69daeb-1DhaQyJFoU1PfwnSvR6ZCCqA2INA6U.jpg",
            "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/hero/1488521787991-ed7bbaae773c-blibOcPXSohL2szxIA7sxa994D9FM2.jpg",
      
    // 02. Single Mothers — Strong, dignified maternal presence
    singleMother:
      // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
            "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1578357078586-491adf1aa5ba-dpNnaatkwDdt4tqYfT2d7zBT8LaupA.jpg",
    // 03. Disability & Chronic Care — Gentle care and support
    disability:
      // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1544005313-94ddf0286df2-BVESAhWxR6TdrXbnrpbJl0lFbcBMMA.jpg",
            "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1587854692152-cbe660dbde88-0sGVgWvq3XTzpZbfsMOBzjkw52MuGS.jpg",
    // 04. Elderly Care — Wise, weathered elder portrait
    elderly:
      // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1506794778202-cad84cf45f1d-B2iwaadVOWH8ObJJ520uTVh3sQe6WN.jpg",
            "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/campaigns/1469571486292-0ba58a3f068b-PRMzoKgZCC5LxM3vijEkak1I4bYpax.jpg",
  },
  campaigns: [
    // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1518709268805-4e9042af9f23-IN2RbMN8Bfo2ERsONsZmzKtSXD7qk1.jpg",
    // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1593113598332-cd288d649433-AGWS6F4TGhxe74RPoIos10BNIMUQxq.jpg",
    // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1547471080-7cc2caa01a7e-MJNl5nAFqViyD2FMUwE3smjcMGFVHs.jpg",
        // 01. Clean Water & Boreholes
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/auth/1541252260730-0412e8e2108e-ZHjWb7kSt8A7YKbj1KOev5uCGu5H0q.jpg",
    // 02. Rural Education & Classrooms
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/campaigns/1497486751825-1233686d5d80-eX9O9CjsQ83l8qD1DmgBMnnSzG9lvF.jpg",
    // 03. Emergency Food & Flood Relief
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1593113598332-cd288d649433-AGWS6F4TGhxe74RPoIos10BNIMUQxq.jpg",
  ],
  partners: [
    // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1516026672322-bc52d61a55d5-jl7x0f1V7ClaZ9GD0IssTYaMpwcjEt.jpg",
    // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1593113598332-cd288d649433-AGWS6F4TGhxe74RPoIos10BNIMUQxq.jpg",
    // "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1547471080-7cc2caa01a7e-MJNl5nAFqViyD2FMUwE3smjcMGFVHs.jpg",
        "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1518281420975-50db6e5d0a97-vvCpn5JuyXz7GnQOpgiuifVGiz97J1.jpg",
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1593113630400-ea4288922497-chDsyDJry3duaUTBIMhJGNwxe0WrW4.jpg",
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1587854692152-cbe660dbde88-0sGVgWvq3XTzpZbfsMOBzjkw52MuGS.jpg",
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1532629345422-7515f3d16bb6-UHj7zG0vEjVjVMxdx4a0s4YriEHzW9.jpg",
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1500534623283-312aade485b7-TwfGiJb7Ic84cmgfH6c6Uy0eP8aSjg.jpg",
    "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/editorial/1464822759023-fed622ff2c3b-v10G2IV9kwvKWFnl2xwptg1TZdka6C.jpg",
  ],
} as const;


// List of overused cliché Unsplash IDs or test uploads to automatically upgrade
const CLICHE_OR_TEST_PATTERNS = [
  // "1488521787991", // Overused Unsplash charity crowd 1
  // "1509099836639", // Overused Unsplash charity crowd 2
  // "1469571486292", // Overused Unsplash charity crowd 3
  // "1541252260730", // Overused Unsplash charity crowd 4
  // "1497486751825", // Overused Unsplash classroom
    "1509198397868", // PS4 controller hash collision
  "1509099836639", // Overused Unsplash charity crowd (kids in uniform)
  // "1542810634",
  "1534528741775", // Western fashion studio headshot
  "1544005313",    // Western studio headshot
  "1506794778202", // Western studio male headshot
];

export function resolveEditorialImage(
  rawUrl: string | undefined | null,
  fallbackIndex = 0,
  pool: readonly string[] = EDITORIAL_ASSETS.campaigns
): string {
  const safeFallback = pool[fallbackIndex % pool.length];
  if (!rawUrl || typeof rawUrl !== "string" || rawUrl.trim() === "") {
    return safeFallback;
  }
  const isCliche = CLICHE_OR_TEST_PATTERNS.some((id) => rawUrl.includes(id));
  if (isCliche) return safeFallback;
  return rawUrl;
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. GLOBAL SVG 35MM FILM LUT & ANALOG GRAIN FILTER
//    Mount <EditorialFilmFilter /> once (or it auto-mounts cleanly) to give all
//    photos a unified Kodak Portra / Leica photojournalism color grade.
// ─────────────────────────────────────────────────────────────────────────────
export const EditorialFilmFilter = () => (
  <svg
    className="pointer-events-none fixed top-0 left-0 w-0 h-0 opacity-0"
    aria-hidden="true"
  >
    <defs>
      {/* Warm Editorial Portra Grade: rich shadows, golden-skin midtones, muted cyan */}
      <filter id="amana-film-grade" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="
            1.06  0.04  0.00  0  0.01
            0.02  1.01  0.01  0  0.00
           -0.02  0.02  0.92  0  0.02
            0.00  0.00  0.00  1  0.00
          "
        />
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude="1" exponent="0.96" offset="0" />
          <feFuncG type="gamma" amplitude="1" exponent="0.98" offset="0" />
          <feFuncB type="gamma" amplitude="0.95" exponent="1.04" offset="0.01" />
        </feComponentTransfer>
      </filter>
    </defs>
  </svg>
);

// ─────────────────────────────────────────────────────────────────────────────
// 3. BESPOKE FINE-LINE CULTURAL & BOTANICAL SVG ILLUSTRATIONS
//    Hand-crafted vector engravings that replace generic icons & stock fillers.
// ─────────────────────────────────────────────────────────────────────────────

/** Ethiopian Clay Water Vessel (Ensira) & Ripples — For Water / Mission sections */
export const ClayVesselSVG = ({ className = "w-32 h-32" }: { className?: string }) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Water Ripples at Base */}
    <ellipse
      cx="80"
      cy="136"
      rx="52"
      ry="9"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeDasharray="4 4"
      opacity="0.45"
    />
    <ellipse
      cx="80"
      cy="136"
      rx="32"
      ry="5"
      stroke="currentColor"
      strokeWidth="1.2"
      opacity="0.7"
    />
    {/* Traditional Ensira Vessel Silhouette */}
    <path
      d="M68 28H92L88 46C108 56 118 76 114 98C110 118 96 130 80 130C64 130 50 118 46 98C42 76 52 56 72 46L68 28Z"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="currentColor"
      fillOpacity="0.06"
    />
    {/* Neck & Handle Rings */}
    <path
      d="M65 28H95M70 46H90"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M70 36C56 36 50 48 56 58M90 36C104 36 110 48 104 58"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Tibeb Geometric Belly Band */}
    <path
      d="M48 88L58 80L68 88L80 78L92 88L102 80L112 88"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.75"
    />
    {/* Rising Water Drop / Seed of Life */}
    <path
      d="M80 10C80 10 86 17 86 21C86 24.3137 83.3137 27 80 27C76.6863 27 74 24.3137 74 21C74 17 80 10 80 10Z"
      fill="currentColor"
    />
  </svg>
);

/** Ethiopian Highland Sun, Terraced Mountains & Star — For Hero / Impact sections */
export const HighlandSunSVG = ({ className = "w-32 h-32" }: { className?: string }) => (
  <svg
    viewBox="0 0 180 180"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Outer Arch Frame */}
    <path
      d="M30 155V80C30 46.8629 56.8629 20 90 20C123.137 20 150 46.8629 150 80V155H30Z"
      stroke="currentColor"
      strokeWidth="1.4"
      fill="currentColor"
      fillOpacity="0.04"
    />
    {/* Radiant Sun Rays */}
    <circle cx="90" cy="74" r="18" stroke="currentColor" strokeWidth="1.4" />
    <path
      d="M90 44V34M90 114V104M60 74H50M130 74H120M68 52L61 45M112 52L119 45M68 96L61 103M112 96L119 103"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      opacity="0.65"
    />
    {/* Simien / Entoto Highland Terraces */}
    <path
      d="M30 132L66 104L98 126L124 106L150 128"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M30 144C58 134 82 138 110 132C128 128 140 136 150 142"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeDasharray="3 3"
      opacity="0.7"
    />
  </svg>
);

/** Botanical Olive / Coffee Branch Engraving — For Stewardship & Quotes */
export const BotanicalBranchSVG = ({
  className = "w-28 h-28",
}: {
  className?: string;
}) => (
  <svg
    viewBox="0 0 140 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M28 114C46 88 74 58 114 26"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Left Leaves */}
    <path
      d="M48 90C34 86 30 72 40 64C50 68 54 80 48 90Z"
      stroke="currentColor"
      strokeWidth="1.3"
      fill="currentColor"
      fillOpacity="0.08"
    />
    <path
      d="M72 66C58 62 54 48 64 40C74 44 78 56 72 66Z"
      stroke="currentColor"
      strokeWidth="1.3"
      fill="currentColor"
      fillOpacity="0.08"
    />
    {/* Right Leaves */}
    <path
      d="M60 78C74 82 86 74 84 62C72 60 62 68 60 78Z"
      stroke="currentColor"
      strokeWidth="1.3"
      fill="currentColor"
      fillOpacity="0.08"
    />
    <path
      d="M86 52C100 56 112 48 110 36C98 34 88 42 86 52Z"
      stroke="currentColor"
      strokeWidth="1.3"
      fill="currentColor"
      fillOpacity="0.08"
    />
    {/* Coffee Berries / Seeds */}
    <circle cx="52" cy="84" r="3" fill="currentColor" />
    <circle cx="76" cy="60" r="3" fill="currentColor" />
  </svg>
);

// ─────────────────────────────────────────────────────────────────────────────

/** Ethiopian Tibeb Geometric Diamond Emblem — Traditional highland textile motif */
export const TibebEmblem = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2L22 12L12 22L2 12L12 2Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M12 6L18 12L12 18L6 12L12 6Z"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

// 4. <EditorialImage /> — Awwwards Film-Graded Image with SVG Archival Fallback
// ─────────────────────────────────────────────────────────────────────────────
interface EditorialImageProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallbackIndex?: number;
  caption?: string;
  subcaption?: string;
  containerClassName?: string;
  enableFilmGrade?: boolean;
}

export const EditorialImage = React.forwardRef<
  HTMLImageElement,
  EditorialImageProps
>(
  (
    {
      src,
      alt,
      fallbackIndex = 0,
      caption,
      subcaption,
      containerClassName = "",
      className = "",
      enableFilmGrade = true,
      ...rest
    },
    ref
  ) => {
    const [hasError, setHasError] = useState(false);
    const resolvedSrc = resolveEditorialImage(src, fallbackIndex);

    return (
      <div
        className={`relative overflow-hidden bg-card select-none ${containerClassName}`}
      >
        {!hasError ? (
          <>
            <img
              ref={ref}
              loading="eager"
              decoding="async"

              src={resolvedSrc}
              alt={alt}
              onError={() => setHasError(true)}

              style={
                enableFilmGrade
                  ? {
                      filter:
                        "url(#amana-film-grade) contrast(1.06) saturate(0.86)",
                    }
                  : undefined
              }
              className={`w-full h-full object-cover ${className}`}
              {...rest}
            />
            {/* Warm Editorial Shadow & Highlight Wash */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-multiply bg-amber-950/10 dark:bg-emerald-950/20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent"
            />
          </>
        ) : (
          /* Bespoke Archival SVG Engraving Fallback (Replaces broken images gracefully) */
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-card border border-border/60">
            <HighlandSunSVG className="w-28 h-28 text-primary/70 mb-3" />
            <span className="font-serif italic text-sm text-foreground/80">
              Addis Ababa Field Archive
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-1">
              HopeBridge · Amana Stewardship
            </span>
          </div>
        )}

        {/* Optional Editorial Caption Overlay */}
        {(caption || subcaption) && (
          <div className="pointer-events-none absolute bottom-4 left-5 right-5 z-10 flex items-end justify-between gap-3 text-white">
            <div>
              {subcaption && (
                <span className="font-serif italic text-xs sm:text-sm text-white/80 block">
                  {subcaption}
                </span>
              )}
              {caption && (
                <span className="text-xs sm:text-sm font-medium tracking-wide text-white/95">
                  {caption}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);
EditorialImage.displayName = "EditorialImage";
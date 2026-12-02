// AdSense ad unit slot IDs (AdSense → Ads → By ad unit). Placements live in the pages.
export const AD_SLOTS = {
  /** "Display 1" — horizontal, responsive. Between content sections. */
  displayHorizontal: "2190904160",
  /** "Display 2" — vertical side rails in the gutters of unit pages on wide screens. */
  displayVertical: "8251161464",
  /** "Multiplex ads 1" — grid of native ads at the end of content. */
  multiplex: "8900616896",
  /** Older responsive display unit already used at the bottom of browse pages. */
  legacyDisplay: "9606330226",
} as const;

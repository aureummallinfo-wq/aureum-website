export type ImmersiveMediaKind = 'image' | 'floor-plan';

export type ImmersiveMediaAsset = {
  id: string;
  kind: ImmersiveMediaKind;
  label: string;
  title: string;
  description: string;
  alt: string;
  caption: string;
  src: string;
  width?: number;
  height?: number;
};

/** The 360° concept tour is a separate Vercel project (github.com/aureummallinfo-wq/360-aureum-virtual), embedded on demand. */
export const VIRTUAL_TOUR = {
  url: 'https://360-aureum-virtual.vercel.app/',
  poster: '/assets/aureum/approved/renders/aureum-architecture-aerial-v2.webp',
  posterAlt: 'Aerial view of Aureum Mall & Residences, the starting point of the 360° tour',
  note: 'Artist’s impression: 360° concept views based on the architects’ perspective images. Surroundings, furnishings and connections between spaces are illustrative, not an approved floor plan. Confirm current layouts with the sales team.',
} as const;

/** Approved D5 Showreel experiences supplied by the project team. They open in D5's own viewer so the
 * heavyweight 8K panorama is never downloaded as part of the Aureum page load. */
export const D5_VIRTUAL_TOURS = [
  {
    id: 'second-floor-shopping-360',
    label: 'The mall',
    title: 'Second Floor Shopping Area 360°',
    description: 'Look around the planned second-floor shopping area, with shopfronts on every side.',
    url: 'https://share.d5render.com/user-hub/showreel/shortLink/9607ip',
    poster: '/assets/aureum/approved/mall/aureum-mall-shopfronts-v2.webp',
    posterAlt: 'Artist’s impression of shopfronts at Aureum Mall',
  },
  {
    id: 'playland-360',
    label: 'Family leisure',
    title: 'Play Land 360°',
    description: 'Walk through the planned play land in an 8K interactive view before your visit.',
    url: 'https://share.d5render.com/user-hub/showreel/shortLink/FtPYTe',
    poster: '/assets/aureum/approved/leisure/aureum-playland-1.webp',
    posterAlt: 'Artist’s impression of the Aureum play land',
  },
  {
    id: 'trampoline-360',
    label: 'Family leisure',
    title: 'Trampoline Park 360°',
    description: 'Explore the trampoline park experience next to the food court and play land.',
    url: 'https://share.d5render.com/user-hub/showreel/shortLink/4vk6qz',
    poster: '/assets/aureum/approved/leisure/aureum-trampoline-park.webp',
    posterAlt: 'Artist’s impression of the Aureum trampoline park',
  },
  {
    id: 'office-360',
    label: 'Work / offices',
    title: 'Office 360°',
    description: 'Step into the full-glass office experience with Ring Road views and a focused arrival.',
    url: 'https://showreel.d5render.com/personal-krpano?directory=https://usa.asset.d5cdn.com/tourProject/pano_roam_1793802211775_3314448/&tourId=2117987816020766721',
    poster: '/assets/aureum/approved/offices/aureum-office-open-plan-v2.webp',
    posterAlt: 'Artist’s impression of an Aureum office workspace',
  },
] as const;

/**
 * The official TVC, played silently on a loop as a background from our own files (no soundtrack, fast-start MP4):
 * 720p for phones, 1080p for larger screens. Full version with sound: youtube.com/watch?v=Y7RDAxEacbI
 */
export const BRAND_FILM = {
  sources: [
    { src: '/video/aureum-tvc-720.mp4', media: '(max-width: 760px)' },
    { src: '/video/aureum-tvc-1080.mp4' },
  ],
  title: 'Aureum Mall & Residences | Official TVC',
  poster: '/assets/aureum/approved/renders/aureum-exterior-ring-road-interchange-v2.webp',
  posterAlt: 'Aureum Mall & Residences at the Bahria Town Ring Road Interchange',
} as const;

export const MEDIA_PRINCIPLES = [
  'Images are artist’s impressions; brand signage is illustrative.',
  'Floor plans follow the current project drawings and are subject to final approval.',
  'Visit the sales team to see current progress and availability.',
] as const;

export const PROJECT_MEDIA: readonly ImmersiveMediaAsset[] = [
  {
    id: 'architecture-aerial',
    kind: 'image',
    label: 'The architecture',
    title: 'A landmark at the interchange',
    description: 'An aerial view of the mall, residences and hotel arranged around Aureum’s central arrival. Artist’s impression.',
    alt: 'Aerial view of Aureum Mall & Residences showing the mall entrance, residences and hotel',
    caption: 'Aureum Mall & Residences at the Bahria Town Ring Road Interchange.',
    src: '/assets/aureum/approved/renders/aureum-architecture-aerial-v2.webp',
  },
  {
    id: 'architecture-context',
    kind: 'image',
    label: 'The address',
    title: 'The project from above',
    description: 'A context view of Aureum and the roads around the Bahria Town Ring Road Interchange. Artist’s impression.',
    alt: 'Aerial context view of Aureum Mall & Residences at the Bahria Town Ring Road Interchange',
    caption: 'The address from above. Surroundings are illustrative.',
    src: '/assets/aureum/approved/renders/aureum-architecture-context-v2.webp',
  },
  {
    id: 'architecture-dusk',
    kind: 'image',
    label: 'The arrival',
    title: 'Aureum at dusk',
    description: 'The glass atrium and hotel frontage glowing as the destination moves into the evening. Artist’s impression.',
    alt: 'Aureum Mall & Residences at dusk with the glass atrium glowing',
    caption: 'Aureum at dusk. Facade details and signage are illustrative.',
    src: '/assets/aureum/approved/renders/aureum-architecture-dusk-v2.webp',
  },
  {
    id: 'mall-atrium',
    kind: 'image',
    label: 'The mall',
    title: 'Three retail levels around a central atrium',
    description: 'Shopfronts, kiosks and escalators around the central atrium. Artist’s impression; brand signage is illustrative.',
    alt: 'Aureum Mall central atrium with shoppers and escalators',
    caption: 'Ground floor 26 ft; first and second floors 18 ft.',
    src: '/assets/aureum/approved/mall/aureum-mall-atrium-v2.webp',
  },
  {
    id: 'food-court',
    kind: 'image',
    label: 'Dining & leisure',
    title: 'Food court beside the playland',
    description: 'The third-floor food court sits beside an 11,948 sq ft playland and a 6,329 sq ft trampoline park. Artist’s impression.',
    alt: 'Aureum food court with families dining',
    caption: 'Food court units of around 301 sq ft.',
    src: '/assets/aureum/approved/mall/aureum-food-court-v2.webp',
  },
  {
    id: 'residence-lounge',
    kind: 'image',
    label: 'Residences',
    title: 'Light, space and calm',
    description: 'Open living and dining areas with floor-to-ceiling glazing. Interior impression.',
    alt: 'Aureum apartment lounge with open kitchen',
    caption: 'Studios, one- and two-bedroom apartments on the 6th to 12th floors.',
    src: '/assets/aureum/approved/residences/one-bed/aureum-one-bed-lounge-kitchen.webp',
  },
  {
    id: 'ground-floor',
    kind: 'floor-plan',
    label: 'Ground floor',
    title: 'Ground floor plan',
    description: 'Large-format retail, a showroom and the central atrium.',
    alt: 'Aureum Mall ground floor plan',
    caption: 'Ground floor plan from the current project drawings, subject to final approval.',
    src: '/assets/aureum/approved/floor-plans/aureum-ground-floor-plan-2026-v2.webp',
  },
  {
    id: 'first-floor',
    kind: 'floor-plan',
    label: 'First floor',
    title: 'First floor plan',
    description: 'A premium retail floor with a seamless customer experience.',
    alt: 'Aureum Mall first floor plan',
    caption: 'First floor plan from the Aureum project materials.',
    src: '/assets/aureum/approved/floor-plans/aureum-first-floor-plan-v2.webp',
  },
  {
    id: 'residential-floor',
    kind: 'floor-plan',
    label: 'Residential floor',
    title: 'Typical residential floor',
    description: 'Studios, one- and two-bedroom apartments and Signature Glass Apartments around an open-to-sky courtyard, with offices on the right-hand side.',
    alt: 'Typical Aureum residential floor plan',
    caption: 'Typical residential floor, 6th to 12th floors.',
    src: '/assets/aureum/approved/floor-plans/aureum-residential-floor-plan-2026-v2.webp',
  },
] as const;

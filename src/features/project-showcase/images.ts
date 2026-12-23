import type { ShowcaseImage } from './components/ProjectShowcase';

const base = '/assets/aureum/approved';

export const MALL_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/mall/aureum-mall-atrium.webp`, alt: 'Aureum Mall central atrium with shoppers and escalators', label: 'The central atrium' },
  { src: `${base}/mall/aureum-mall-escalators.webp`, alt: 'Escalators linking the Aureum Mall retail levels', label: 'Three retail levels' },
  { src: `${base}/mall/aureum-mall-shopfronts.webp`, alt: 'Shopfronts along a wide Aureum Mall passage', label: 'Shopfronts & passages' },
];

export const FOOD_COURT_IMAGE: ShowcaseImage = { src: `${base}/mall/aureum-food-court.webp`, alt: 'Aureum food court with families dining', label: 'The food court' };

export const LEISURE_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/leisure/aureum-playland-1.webp`, alt: 'Colourful Aureum playland with rides for children', label: 'Playland · 11,948 sq ft' },
  { src: `${base}/leisure/aureum-playland-2.webp`, alt: 'Arcade games in the Aureum playland', label: 'Gaming zone' },
  { src: `${base}/leisure/aureum-playland-3.webp`, alt: 'Family entertainment rides in the Aureum playland', label: 'Family entertainment' },
];

/** Office interiors: the December 2026 office hall renders, then the catalogue reception. */
export const OFFICE_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/offices/aureum-office-open-plan.webp`, alt: 'Open-plan Aureum office hall with stone-clad columns, planters and floor-to-ceiling glazing', label: 'Open-plan office hall' },
  { src: `${base}/offices/aureum-office-workstations.webp`, alt: 'Rows of Aureum office workstations beside full-height windows', label: 'Workstations' },
  { src: `${base}/offices/aureum-office-reception.webp`, alt: 'Aureum corporate office reception with timber seating and wayfinding signage', label: 'Reception & wayfinding' },
];

export const RESIDENCE_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/residences/aureum-lounge-1.webp`, alt: 'Aureum apartment lounge with open kitchen', label: 'Living & kitchen' },
  { src: `${base}/residences/aureum-bedroom-1.webp`, alt: 'Aureum apartment bedroom with built-in wardrobes', label: 'Bedroom' },
  { src: `${base}/residences/aureum-corridor-1.webp`, alt: 'Hotel-style residential corridor at Aureum', label: 'Residential corridor' },
  { src: `${base}/residences/aureum-lounge-2.webp`, alt: 'Aureum apartment living area with a sectional sofa and abstract wall art', label: 'Living area' },
  { src: `${base}/residences/aureum-bedroom-2.webp`, alt: 'Aureum apartment bedroom with a TV wall', label: 'Bedroom view' },
  { src: `${base}/residences/aureum-corridor-2.webp`, alt: 'Residential corridor with numbered apartment doors', label: 'Arrival corridor' },
];

/** Five-second interior walkthrough clips (silent, 1280 × 960), in the order a resident arrives home. */
export const RESIDENCE_CLIPS = [
  { src: '/video/aureum-corridor-clip-1.mp4', label: 'The residential corridor', detail: 'Hotel-style corridors with marble floors and soft linear lighting.' },
  { src: '/video/aureum-corridor-clip-2.mp4', label: 'Walking to your door', detail: 'Numbered, back-lit apartment entrances along a quiet hallway.' },
  { src: '/video/aureum-corridor-clip-3.mp4', label: 'Your front door', detail: 'A full-height door opens straight into the living space.' },
  { src: '/video/aureum-lounge-clip.mp4', label: 'Living & dining', detail: 'Open kitchen, dining and lounge with floor-to-ceiling glazing.' },
] as const;

export const ONE_BEDROOM_VIRTUAL_TOUR = {
  src: '/video/aureum-1-bedroom-virtual-tour.mp4',
  poster: '/video/posters/aureum-1-bedroom-virtual-tour.webp',
  label: '1-bedroom virtual tour',
} as const;

export const STUDIO_VIRTUAL_TOUR = {
  src: '/video/aureum-studio-virtual-tour.mp4',
  poster: '/video/posters/aureum-studio-virtual-tour.webp',
  label: 'Studio apartment virtual tour',
} as const;

export const AMENITIES_VIDEO = {
  src: '/video/aureum-amenities.mp4',
  poster: '/video/posters/aureum-amenities.webp',
  label: 'Aureum amenities video',
} as const;

export const RESIDENCE_FEATURED_VIDEOS = [
  {
    src: STUDIO_VIRTUAL_TOUR.src,
    poster: STUDIO_VIRTUAL_TOUR.poster,
    label: 'Studio apartment virtual tour',
    detail: 'A compact studio layout with the living, sleeping and kitchen zones brought together.',
  },
  {
    src: ONE_BEDROOM_VIRTUAL_TOUR.src,
    poster: ONE_BEDROOM_VIRTUAL_TOUR.poster,
    label: '1-bedroom apartment virtual tour',
    detail: 'A separate bedroom, living space and kitchen arranged for everyday life.',
  },
] as const;

export const CUTAWAY_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/residences/aureum-studio-cutaway.webp`, alt: 'Representative 3D layout of an Aureum studio apartment', label: 'Studio · representative layout' },
  { src: `${base}/residences/aureum-two-bed-cutaway.webp`, alt: 'Representative 3D layout of an Aureum two-bedroom apartment', label: 'Two bedrooms · representative layout' },
];

const PLAN_NOTE = 'Subject to final approved drawings';

export const FLOOR_PLAN_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/floor-plans/aureum-ground-floor-plan-2026-v2.webp`, alt: 'Aureum ground floor plan with retail, showroom and the central atrium', label: 'Ground floor · 26 ft', note: PLAN_NOTE },
  { src: `${base}/floor-plans/aureum-first-floor-plan-v2.webp`, alt: 'Aureum first floor plan with shops, kiosks and the grocery store', label: 'First floor · 18 ft', note: PLAN_NOTE },
  { src: `${base}/floor-plans/aureum-food-court-floor-plan-2026-v2.webp`, alt: 'Aureum third floor plan with food court, playland and trampoline park', label: 'Third floor · food court · 25 ft', note: PLAN_NOTE },
  { src: `${base}/floor-plans/aureum-second-floor-plan-2026-v2.webp`, alt: 'Aureum second floor plan with numbered shops around the atrium', label: 'Second floor · 18 ft', note: PLAN_NOTE },
  { src: `${base}/floor-plans/aureum-residential-floor-plan-2026-v2.webp`, alt: 'Typical Aureum residential floor with apartments around an open-to-sky courtyard and offices', label: 'Typical residential floor · 6th to 12th', note: PLAN_NOTE },
  { src: `${base}/floor-plans/aureum-basement-1-plan-2026-v2.webp`, alt: 'Aureum basement level 1 parking plan', label: 'Basement level 1 · parking', note: PLAN_NOTE },
  { src: `${base}/floor-plans/aureum-basement-2-plan-2026-v2.webp`, alt: 'Aureum basement level 2 parking plan', label: 'Basement level 2 · parking', note: PLAN_NOTE },
];

export const LOCATION_MAP: ShowcaseImage = { src: `${base}/location/aureum-location-map-premium-2026.webp`, alt: 'Premium aerial location map showing Aureum Mall & Residences at the Bahria Town Ring Road Interchange in Lahore', label: 'Bahria Town Ring Road Interchange', note: 'Illustrative satellite map, not to scale' };

export const PARKING_IMAGE: ShowcaseImage = { src: `${base}/parking/aureum-basement-parking.webp`, alt: 'Aureum basement parking level with marked bays', label: 'Basement parking' };

export const ARCHITECTURE_AERIAL: ShowcaseImage = { src: `${base}/renders/aureum-architecture-aerial.webp`, alt: 'Aerial view of Aureum Mall & Residences showing the mall entrance, residences and hotel', label: 'The Aureum destination' };
export const ARCHITECTURE_DUSK: ShowcaseImage = { src: `${base}/renders/aureum-architecture-dusk.webp`, alt: 'Aureum Mall & Residences at dusk with the glass atrium glowing', label: 'Aureum at dusk' };
export const ARCHITECTURE_CONTEXT: ShowcaseImage = { src: `${base}/renders/aureum-architecture-context.webp`, alt: 'Aerial context view of Aureum Mall & Residences at the Bahria Town Ring Road Interchange', label: 'The address from above' };

export const EXTERIOR_EVENING: ShowcaseImage = { src: `${base}/renders/aureum-exterior-evening.webp`, alt: 'Aureum Mall & Residences in the evening with warm lighting', label: 'Aureum in the evening' };
export const EXTERIOR_NIGHT: ShowcaseImage = EXTERIOR_EVENING;
export const EXTERIOR_DAY_WIDE: ShowcaseImage = { src: `${base}/renders/aureum-exterior-day-wide.webp`, alt: 'Aureum Mall & Residences during the day, showing the full building with residences, hotel and mall', label: 'The complete destination' };
export const EXTERIOR_NIGHT_WIDE: ShowcaseImage = EXTERIOR_DAY_WIDE;
export const RING_ROAD_SUNSET: ShowcaseImage = { src: `${base}/renders/aureum-ring-road-sunset.jpg`, alt: 'Aureum Mall & Residences at sunset viewed from Ring Road', label: 'From Ring Road' };
export const MAIN_ROAD_VIEW: ShowcaseImage = { src: `${base}/renders/aureum-main-road-view.jpg`, alt: 'Aureum Mall & Residences viewed from the main road underpass', label: 'From the main road' };
export const GLASS_ATRIUM_AERIAL: ShowcaseImage = { src: `${base}/renders/aureum-glass-atrium-aerial.jpg`, alt: 'Aerial view of the Aureum Mall glass atrium entrance with fountain', label: 'The glass atrium' };
export const GLASS_ATRIUM_CLOSE: ShowcaseImage = { src: `${base}/renders/aureum-glass-atrium-close.jpg`, alt: 'Close-up of the Aureum Mall geometric glass atrium structure', label: 'Atrium detail' };

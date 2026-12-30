import type { ShowcaseImage } from './components/ProjectShowcase';

const base = '/assets/aureum/approved';

export const MALL_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/mall/aureum-mall-atrium-v2.webp`, alt: 'Aureum Mall central atrium with shoppers and escalators', label: 'The central atrium' },
  { src: `${base}/mall/aureum-mall-escalators-v2.webp`, alt: 'Escalators linking the Aureum Mall retail levels', label: 'Three retail levels' },
  { src: `${base}/mall/aureum-mall-shopfronts-v2.webp`, alt: 'Shopfronts along a wide Aureum Mall passage', label: 'Shopfronts & passages' },
];

export const FOOD_COURT_IMAGE: ShowcaseImage = { src: `${base}/mall/aureum-food-court-v2.webp`, alt: 'Aureum food court with families dining', label: 'The food court' };

export const LEISURE_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/leisure/aureum-playland-1.webp`, alt: 'Colourful Aureum playland with rides for children', label: 'Playland · 11,948 sq ft' },
  { src: `${base}/leisure/aureum-playland-2.webp`, alt: 'Arcade games in the Aureum playland', label: 'Gaming zone' },
  { src: `${base}/leisure/aureum-playland-3.webp`, alt: 'Family entertainment rides in the Aureum playland', label: 'Family entertainment' },
];

/** Planned amenities. Stills from the earlier 360° concept, approved for use as pictures (the tour itself is retired). */
export const AMENITY_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/amenities/aureum-pool.webp`, alt: 'Indoor swimming pool with planted walls and a wide view over the city', label: 'Swimming pool' },
  { src: `${base}/amenities/aureum-gym.webp`, alt: 'Double-height gym with timber walls and strength machines', label: 'Gym' },
  { src: `${base}/amenities/aureum-yoga.webp`, alt: 'Bright yoga and Pilates studio with timber slats and indoor trees', label: 'Yoga centre' },
  { src: `${base}/amenities/aureum-prayer-hall.webp`, alt: 'Carpeted prayer hall with patterned window screens and an Aureum sign at the entrance', label: 'Masjid' },
];

/** Office interiors: the December 2026 office hall renders. */
export const OFFICE_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/offices/aureum-office-open-plan-v2.webp`, alt: 'Open-plan Aureum office hall with stone-clad columns, planters and floor-to-ceiling glazing', label: 'Open-plan office hall' },
  { src: `${base}/offices/aureum-office-workstations.webp`, alt: 'Rows of Aureum office workstations beside full-height windows', label: 'Workstations' },
  { src: `${base}/offices/aureum-office-focus-pods.webp`, alt: 'Upholstered focus pods and planters beside the Aureum office floor', label: 'Focus pods' },
];

/*
 * Every home type has its own pictures. A picture may appear on several pages, but always for the same
 * home type, so buyers never see one room presented as two different homes.
 */
export const STUDIO_IMAGES = {
  wholeRoom: { src: `${base}/residences/studio/aureum-studio-whole-room.webp`, alt: 'Aureum studio seen from the entrance, with the kitchen, bed and seating in one room', label: 'Studio · the whole room' },
  bed: { src: `${base}/residences/studio/aureum-studio-bed.webp`, alt: 'Aureum studio bed with a walnut headboard wall beside the kitchen', label: 'Studio · bed & kitchen' },
  seating: { src: `${base}/residences/studio/aureum-studio-seating.webp`, alt: 'Aureum studio seating corner beside the window and media wall', label: 'Studio · seating corner' },
} as const satisfies Record<string, ShowcaseImage>;

export const ONE_BED_IMAGES = {
  lounge: { src: `${base}/residences/one-bed/aureum-one-bed-lounge.webp`, alt: 'Aureum one-bedroom apartment lounge with a corner sofa and warm cove lighting', label: '1 Bed · lounge' },
  loungeKitchen: { src: `${base}/residences/one-bed/aureum-one-bed-lounge-kitchen.webp`, alt: 'Aureum one-bedroom apartment lounge opening onto the kitchen', label: '1 Bed · lounge & kitchen' },
  seating: { src: `${base}/residences/one-bed/aureum-one-bed-seating.webp`, alt: 'Aureum one-bedroom apartment seating area with abstract wall art', label: '1 Bed · seating area' },
  kitchen: { src: `${base}/residences/one-bed/aureum-one-bed-kitchen.webp`, alt: 'Aureum one-bedroom apartment kitchen seen from the sofa', label: '1 Bed · kitchen from the sofa' },
  bedroom: { src: `${base}/residences/one-bed/aureum-one-bed-bedroom.webp`, alt: 'Aureum one-bedroom apartment bedroom with built-in wardrobes', label: '1 Bed · bedroom' },
  bedroomWindow: { src: `${base}/residences/one-bed/aureum-one-bed-bedroom-window.webp`, alt: 'Aureum one-bedroom apartment bed and armchair beside the window', label: '1 Bed · bedroom by the window' },
} as const satisfies Record<string, ShowcaseImage>;

const REPRESENTATIVE_NOTE = 'Representative artist’s impression';

export const TWO_BED_IMAGES = {
  lounge: { src: `${base}/residences/two-bed/aureum-two-bed-lounge.webp`, alt: 'Two-bedroom apartment lounge with a dark sofa, marble floor and forest mural', label: '2 Bed · lounge', note: REPRESENTATIVE_NOTE },
  kitchen: { src: `${base}/residences/two-bed/aureum-two-bed-kitchen.webp`, alt: 'Two-bedroom apartment kitchen open to the lounge', label: '2 Bed · open kitchen', note: REPRESENTATIVE_NOTE },
  seating: { src: `${base}/residences/two-bed/aureum-two-bed-seating.webp`, alt: 'Two-bedroom apartment seating beside the front door', label: '2 Bed · seating', note: REPRESENTATIVE_NOTE },
  bedroom: { src: `${base}/residences/two-bed/aureum-two-bed-bedroom.webp`, alt: 'Two-bedroom apartment bedroom with built-in wardrobes and dark curtains', label: '2 Bed · bedroom', note: REPRESENTATIVE_NOTE },
  mediaWall: { src: `${base}/residences/two-bed/aureum-two-bed-media-wall.webp`, alt: 'Two-bedroom apartment bedroom media wall with a misty forest mural', label: '2 Bed · bedroom media wall', note: REPRESENTATIVE_NOTE },
} as const satisfies Record<string, ShowcaseImage>;

export const TWO_BED_SERVANT_IMAGES = {
  loungeDining: { src: `${base}/residences/two-bed-servant/aureum-two-bed-servant-lounge.webp`, alt: 'Lounge and six-seat dining table of the two-bedroom home with servant room, seen from above', label: '2 Bed + servant · lounge & dining' },
  bedrooms: { src: `${base}/residences/two-bed-servant/aureum-two-bed-servant-bedrooms.webp`, alt: 'The two matching bedrooms of the two-bedroom home with servant room, seen from above', label: '2 Bed + servant · both bedrooms' },
  kitchen: { src: `${base}/residences/two-bed-servant/aureum-two-bed-servant-kitchen.webp`, alt: 'L-shaped kitchen of the two-bedroom home with servant room, seen from above', label: '2 Bed + servant · kitchen' },
} as const satisfies Record<string, ShowcaseImage>;

export const CORRIDOR_IMAGES: readonly ShowcaseImage[] = [
  { src: `${base}/residences/aureum-corridor-1.webp`, alt: 'Hotel-style residential corridor at Aureum', label: 'Residential corridor' },
  { src: `${base}/residences/aureum-corridor-2.webp`, alt: 'Residential corridor with numbered apartment doors', label: 'Arrival corridor' },
];

/** Every residential interior, home by home, for the gallery page. */
export const RESIDENCE_IMAGES: readonly ShowcaseImage[] = [
  ...Object.values(ONE_BED_IMAGES),
  ...Object.values(STUDIO_IMAGES),
  ...Object.values(TWO_BED_IMAGES),
  ...Object.values(TWO_BED_SERVANT_IMAGES),
  ...CORRIDOR_IMAGES,
];

/** Five-second interior walkthrough clips (silent, 1280 × 960), in the order a resident arrives home. */
export const RESIDENCE_CLIPS = [
  { src: '/video/aureum-corridor-clip-1.mp4', label: 'The residential corridor', detail: 'Hotel-style corridors with marble floors and soft linear lighting.' },
  { src: '/video/aureum-corridor-clip-2.mp4', label: 'Walking to your door', detail: 'Numbered, back-lit apartment entrances along a quiet hallway.' },
  { src: '/video/aureum-corridor-clip-3.mp4', label: 'Your front door', detail: 'A full-height door opens straight into the living space.' },
  { src: '/video/aureum-lounge-clip.mp4', label: 'Living & dining', detail: 'Open kitchen, dining and lounge with floor-to-ceiling glazing.' },
] as const;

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
] as const;

export const STUDIO_CUTAWAY: ShowcaseImage = { src: `${base}/residences/aureum-studio-cutaway.webp`, alt: 'Representative 3D layout of an Aureum studio apartment', label: 'Studio · representative layout' };
export const ONE_BED_CUTAWAY: ShowcaseImage = { src: `${base}/residences/one-bed/aureum-one-bed-cutaway.webp`, alt: 'Representative 3D layout of an Aureum one-bedroom apartment', label: 'One bedroom · representative layout' };
export const TWO_BED_SERVANT_CUTAWAY: ShowcaseImage = { src: `${base}/residences/two-bed-servant/aureum-two-bed-servant-cutaway.webp`, alt: 'Representative 3D layout of an Aureum two-bedroom apartment with servant room', label: 'Two bedrooms + servant room · representative layout' };

export const CUTAWAY_IMAGES: readonly ShowcaseImage[] = [STUDIO_CUTAWAY, ONE_BED_CUTAWAY, TWO_BED_SERVANT_CUTAWAY];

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

export const ARCHITECTURE_AERIAL: ShowcaseImage = { src: `${base}/renders/aureum-architecture-aerial-v2.webp`, alt: 'Aerial view of Aureum Mall & Residences showing the mall entrance, residences and hotel', label: 'The Aureum destination' };
export const ARCHITECTURE_DUSK: ShowcaseImage = { src: `${base}/renders/aureum-architecture-dusk-v2.webp`, alt: 'Aureum Mall & Residences at dusk with the glass atrium glowing', label: 'Aureum at dusk' };
export const ARCHITECTURE_CONTEXT: ShowcaseImage = { src: `${base}/renders/aureum-architecture-context-v2.webp`, alt: 'Aerial context view of Aureum Mall & Residences at the Bahria Town Ring Road Interchange', label: 'The address from above' };

export const EXTERIOR_EVENING: ShowcaseImage = { src: `${base}/renders/aureum-exterior-evening-v2.jpg`, alt: 'Aureum Mall & Residences in the evening with warm lighting', label: 'Aureum in the evening' };
export const EXTERIOR_NIGHT: ShowcaseImage = EXTERIOR_EVENING;
export const EXTERIOR_DAY_WIDE: ShowcaseImage = { src: `${base}/renders/aureum-exterior-day-wide-v2.jpg`, alt: 'Aureum Mall & Residences during the day, showing the full building with residences, hotel and mall', label: 'The complete destination' };
export const EXTERIOR_NIGHT_WIDE: ShowcaseImage = EXTERIOR_DAY_WIDE;
export const RING_ROAD_SUNSET: ShowcaseImage = { src: `${base}/renders/aureum-ring-road-sunset-v2.jpg`, alt: 'Aureum Mall & Residences at sunset viewed from Ring Road', label: 'From Ring Road' };
export const MAIN_ROAD_VIEW: ShowcaseImage = { src: `${base}/renders/aureum-main-road-view-v2.jpg`, alt: 'Aureum Mall & Residences viewed from the main road underpass', label: 'From the main road' };
export const GLASS_ATRIUM_AERIAL: ShowcaseImage = { src: `${base}/renders/aureum-glass-atrium-aerial-v2.jpg`, alt: 'Aerial view of the Aureum Mall glass atrium entrance with fountain', label: 'The glass atrium' };
export const GLASS_ATRIUM_CLOSE: ShowcaseImage = { src: `${base}/renders/aureum-glass-atrium-close.jpg`, alt: 'Close-up of the Aureum Mall geometric glass atrium structure', label: 'Atrium detail' };

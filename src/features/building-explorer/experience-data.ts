export type ExplorerFloor = {
  number: number;
  /** Top of the floor's slab at the glass corner column, in % of the image height. */
  top: number;
  /** How much higher the slab's top edge is at the far right of the facade, from perspective. */
  rise: number;
  /** The same for the slab's bottom edge (the next floor down's rise). */
  bottomRise: number;
};

export type ExplorerRoom = {
  id: string;
  label: string;
  description: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  /** Room size as printed on the approved floor plan, where the plan gives one. */
  size?: string;
  hotspot: { x: number; y: number };
};

export type ExplorerResidence = {
  id: 'studio' | 'one-bedroom' | 'two-bedroom' | 'two-bedroom-inner';
  /** The matching entry in APARTMENT_TYPES (project facts), for its "ideal for" line. */
  typeId: 'studio' | 'one-bedroom' | 'two-bedroom';
  label: string;
  title: string;
  detail: string;
  sizeSqFt: number;
  priceUnitId: string;
  /** The 3D cutaway where one exists, otherwise the approved 2D floor plan with room sizes. */
  cutaway: string;
  cutawayAlt: string;
  /** Intrinsic width / height of the cutaway, so hotspots (in % of the image) stay on their rooms. */
  cutawayRatio: number;
  visual: '3d' | 'plan';
  rooms: readonly ExplorerRoom[];
};

/**
 * The tower render used in step 1 and where its residential storeys sit on it. All positions are
 * percentages of the image itself, measured on the render, so they stay on the facade however the
 * image is cropped. Swap the image and re-measure these numbers to recalibrate.
 *
 * The evening render shows nine storeys above the mall podium; floors 6–12 are mapped to the top
 * seven of them.
 */
export const EXPLORER_TOWER = {
  image: '/assets/aureum/approved/renders/aureum-exterior-evening.jpg',
  imageAlt: 'Aureum Residences tower above Aureum Mall at dusk, with the hotel to the right',
  /** Intrinsic aspect ratio of the render (4688 × 3125). */
  aspectRatio: 4688 / 3125,
  /** Horizontal focus used when the stage crops the image on narrow screens (0 left, 1 right). */
  narrowFocusX: 0.3,
  /** Left edge of the glass corner column. */
  left: 21.1,
  /** Where the glass column meets the stepped facade. */
  corner: 23.8,
  /** Right edge of the residential facade, before the "Aureum Residencies" wall. */
  right: 35.9,
  /** Height of one storey at the glass column. */
  floorHeight: 3.13,
} as const;

export const EXPLORER_FLOORS: readonly ExplorerFloor[] = [
  { number: 12, top: 29.84, rise: 12.87, bottomRise: 12.07 },
  { number: 11, top: 32.95, rise: 12.07, bottomRise: 11.27 },
  { number: 10, top: 36.08, rise: 11.27, bottomRise: 10.39 },
  { number: 9, top: 39.25, rise: 10.39, bottomRise: 9.63 },
  { number: 8, top: 42.42, rise: 9.63, bottomRise: 8.79 },
  { number: 7, top: 45.56, rise: 8.79, bottomRise: 8.03 },
  { number: 6, top: 48.69, rise: 8.03, bottomRise: 7.31 },
];

export const EXPLORER_RESIDENCES: readonly ExplorerResidence[] = [
  {
    id: 'studio',
    typeId: 'studio',
    label: 'Studio',
    title: 'Studio Apartment',
    detail: 'A compact open-plan home with a private bathroom, built-in storage and balcony.',
    sizeSqFt: 426,
    priceUnitId: 'apartments-0',
    cutaway: '/assets/aureum/approved/residences/aureum-studio-cutaway.webp',
    cutawayAlt: 'Representative isometric cutaway of an Aureum studio apartment',
    cutawayRatio: 1800 / 1815,
    visual: '3d',
    rooms: [
      {
        id: 'living-kitchen',
        label: 'Living & kitchen',
        description: 'The lounge, dining and open kitchen are arranged as one connected everyday space.',
        image: '/assets/aureum/approved/residences/aureum-lounge-1.webp',
        imageAlt: 'Aureum apartment lounge with open kitchen',
        imagePosition: 'center',
        hotspot: { x: 29, y: 45 },
      },
      {
        id: 'sleeping-zone',
        label: 'Sleeping zone',
        description: 'Built-in wardrobes and a full bedroom setting make the studio feel composed rather than temporary.',
        image: '/assets/aureum/approved/residences/aureum-bedroom-1.webp',
        imageAlt: 'Aureum apartment bedroom with built-in wardrobes',
        imagePosition: 'center',
        hotspot: { x: 50, y: 39 },
      },
      {
        id: 'arrival',
        label: 'Private arrival',
        description: 'Hotel-style residential corridors lead to numbered, back-lit apartment entrances.',
        image: '/assets/aureum/approved/residences/aureum-corridor-1.webp',
        imageAlt: 'Hotel-style residential corridor at Aureum',
        imagePosition: 'center',
        hotspot: { x: 69, y: 71 },
      },
    ],
  },
  {
    id: 'one-bedroom',
    typeId: 'one-bedroom',
    label: '1 Bed',
    title: 'One-Bedroom Apartment',
    detail: 'A separate bedroom with balcony and bathroom, and a lounge with an open kitchen.',
    sizeSqFt: 658,
    priceUnitId: 'apartments-1',
    cutaway: '/assets/aureum/approved/floor-plans/aureum-1-bed-apartment-floor-plan.webp',
    cutawayAlt: 'Approved floor plan of the 658 sq ft Aureum one-bedroom apartment, with room sizes',
    cutawayRatio: 1500 / 2120,
    visual: 'plan',
    rooms: [
      {
        id: 'lounge',
        label: 'Lounge & kitchen',
        description: 'The lounge opens onto the kitchen, with space for a sofa, armchair and dining.',
        image: '/assets/aureum/approved/residences/aureum-lounge-3.webp',
        imageAlt: 'Aureum apartment lounge',
        size: '14′1½″ × 17′6″',
        hotspot: { x: 47, y: 73 },
      },
      {
        id: 'bedroom',
        label: 'Bedroom',
        description: 'A separate bedroom with a built-in wardrobe, its own bathroom and the balcony beyond.',
        image: '/assets/aureum/approved/residences/aureum-bedroom-1.webp',
        imageAlt: 'Aureum apartment bedroom with built-in wardrobes',
        size: '14′1½″ × 12′0″',
        hotspot: { x: 40, y: 38 },
      },
      {
        id: 'arrival',
        label: 'Residential corridor',
        description: 'Hotel-style residential corridors lead to numbered, back-lit apartment entrances.',
        image: '/assets/aureum/approved/residences/aureum-corridor-1.webp',
        imageAlt: 'Hotel-style residential corridor at Aureum',
        hotspot: { x: 42, y: 80 },
      },
    ],
  },
  {
    id: 'two-bedroom',
    typeId: 'two-bedroom',
    label: '2 Bed',
    title: 'Two-Bedroom Apartment',
    detail: 'Two bedrooms frame a generous living and dining area designed for family life.',
    sizeSqFt: 1103,
    priceUnitId: 'apartments-5',
    cutaway: '/assets/aureum/approved/residences/aureum-two-bed-cutaway.webp',
    cutawayAlt: 'Representative isometric cutaway of an Aureum two-bedroom apartment',
    cutawayRatio: 1800 / 1647,
    visual: '3d',
    rooms: [
      {
        id: 'living-dining',
        label: 'Living & dining',
        description: 'A generous shared space brings the lounge, dining table and kitchen together.',
        image: '/assets/aureum/approved/residences/aureum-lounge-2.webp',
        imageAlt: 'Aureum two-bedroom apartment living area',
        imagePosition: 'center',
        hotspot: { x: 52, y: 72 },
      },
      {
        id: 'primary-bedroom',
        label: 'Primary bedroom',
        description: 'A private bedroom with built-in storage, media wall and its own bathroom.',
        image: '/assets/aureum/approved/residences/aureum-bedroom-2.webp',
        imageAlt: 'Aureum apartment primary bedroom with media wall',
        imagePosition: 'center',
        hotspot: { x: 62, y: 43 },
      },
      {
        id: 'arrival',
        label: 'Residential corridor',
        description: 'A quiet shared corridor separates the residential arrival from the public mall experience.',
        image: '/assets/aureum/approved/residences/aureum-corridor-2.webp',
        imageAlt: 'Aureum residential corridor with numbered apartment entrances',
        imagePosition: 'center',
        hotspot: { x: 27, y: 63 },
      },
    ],
  },
  {
    id: 'two-bedroom-inner',
    typeId: 'two-bedroom',
    label: '2 Bed',
    title: 'Two-Bedroom Apartment',
    detail: 'Two bedrooms with their own bathrooms and balconies, a dining area, lounge, kitchen and an extra room marked SQ on the plan.',
    sizeSqFt: 1381,
    priceUnitId: 'apartments-4',
    cutaway: '/assets/aureum/approved/floor-plans/aureum-2-bed-apartment-floor-plan.webp',
    cutawayAlt: 'Approved floor plan of the 1,381 sq ft Aureum two-bedroom apartment, with room sizes',
    cutawayRatio: 1500 / 2120,
    visual: 'plan',
    rooms: [
      {
        id: 'living-dining',
        label: 'Lounge & dining',
        description: 'The dining area and lounge share one bright space beside the kitchen.',
        image: '/assets/aureum/approved/residences/aureum-lounge-2.webp',
        imageAlt: 'Aureum two-bedroom apartment living area',
        size: 'Lounge 15′10½″ × 9′0″ · Dining 15′10½″ × 8′6″',
        hotspot: { x: 70, y: 64 },
      },
      {
        id: 'bedroom',
        label: 'Bedrooms',
        description: 'Two matching bedrooms, each with a built-in wardrobe, its own bathroom and a balcony.',
        image: '/assets/aureum/approved/residences/aureum-bedroom-2.webp',
        imageAlt: 'Aureum apartment bedroom with media wall',
        size: '14′1½″ × 12′0″ each',
        hotspot: { x: 30, y: 46 },
      },
      {
        id: 'arrival',
        label: 'Residential corridor',
        description: 'A quiet shared corridor separates the residential arrival from the public mall experience.',
        image: '/assets/aureum/approved/residences/aureum-corridor-2.webp',
        imageAlt: 'Aureum residential corridor with numbered apartment entrances',
        hotspot: { x: 82, y: 84 },
      },
    ],
  },
];

export type ExplorerArrivalSpot = ExplorerRoom & {
  /** Short line under the label on the card strip. */
  tagline: string;
};

/**
 * Ground-level arrival: the same dusk render as the tower, framed on the mall podium, with numbered
 * points that open the mall interiors in the room viewer. Hotspots are % of the render itself.
 */
const ARRIVAL_SPOTS: readonly ExplorerArrivalSpot[] = [
  {
    id: 'atrium-entrance',
    label: 'Glass atrium',
    tagline: 'Main mall entrance',
    description: 'The faceted glass atrium is the front door to Aureum Mall, opening into the shopping levels.',
    image: '/assets/aureum/approved/mall/aureum-mall-atrium.webp',
    imageAlt: 'Aureum Mall atrium interior',
    hotspot: { x: 51, y: 79 },
  },
  {
    id: 'shopfronts',
    label: 'Retail frontage',
    tagline: 'Brands on the boulevard',
    description: 'Shopfronts line the mall podium, facing the Ring Road interchange.',
    image: '/assets/aureum/approved/mall/aureum-mall-shopfronts.webp',
    imageAlt: 'Aureum Mall shopfronts',
    hotspot: { x: 28, y: 79 },
  },
  {
    id: 'escalators',
    label: 'Upper levels',
    tagline: 'Escalators through the atrium',
    description: 'Escalators rise through the atrium, linking the shopping floors above the entrance.',
    image: '/assets/aureum/approved/mall/aureum-mall-escalators.webp',
    imageAlt: 'Escalators inside Aureum Mall',
    hotspot: { x: 51, y: 60 },
  },
];

export const EXPLORER_ARRIVAL = {
  image: EXPLORER_TOWER.image,
  imageAlt: 'Aureum Mall podium at dusk, with the glass atrium entrance at the centre',
  aspectRatio: EXPLORER_TOWER.aspectRatio,
  spots: ARRIVAL_SPOTS,
} as const;

/** The approved typical residential floor (6th to 12th), shown from the residence view. */
export const EXPLORER_FLOOR_PLATE = {
  image: '/assets/aureum/approved/floor-plans/aureum-residential-floor-plan-2026-v2.webp',
  imageAlt: 'Typical Aureum residential floor: apartments around an open-to-sky courtyard, the residents\u2019 entrance lobby and the offices',
  aspectRatio: 3060 / 2318,
} as const;

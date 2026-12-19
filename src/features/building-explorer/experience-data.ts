export type ExplorerFloor = {
  number: number;
  top: number;
};

export type ExplorerRoom = {
  id: string;
  label: string;
  description: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  hotspot: { x: number; y: number };
};

export type ExplorerResidence = {
  id: 'studio' | 'two-bedroom';
  label: string;
  title: string;
  detail: string;
  sizeSqFt: number;
  priceUnitId: string;
  cutaway: string;
  cutawayAlt: string;
  rooms: readonly ExplorerRoom[];
};

/**
 * Percentage positions are measured on the approved front elevation
 * (`aureum-exterior-day-view.webp`, 1670 × 942) and are relative to the image itself, not the
 * stage, so they stay aligned with the tower however the image is cropped. `top` is where the
 * floor's slab meets the glass corner of the tower. Keeping the positions in data means the
 * visual can be recalibrated when a newer elevation render is supplied without changing UI code.
 */
export const EXPLORER_FLOORS: readonly ExplorerFloor[] = [
  { number: 12, top: 14.9 },
  { number: 11, top: 20.2 },
  { number: 10, top: 25.3 },
  { number: 9, top: 30.6 },
  { number: 8, top: 35.9 },
  { number: 7, top: 41 },
  { number: 6, top: 46 },
];

/** Geometry of the residential tower on the same elevation image, in image percentages. */
export const EXPLORER_TOWER = {
  /** Intrinsic aspect ratio of the elevation image. */
  aspectRatio: 1670 / 942,
  /** Left edge of the glass wing. */
  left: 19.3,
  /** Right edge of the last stone fin. */
  right: 39.6,
  /** The glass corner where the side face turns towards the viewer. */
  corner: 24.5,
  /** Height of one storey. */
  floorHeight: 5.15,
  /** How far each slab drops from the corner to the far left edge, because of perspective. */
  perspectiveDrop: 4.9,
} as const;

export const EXPLORER_RESIDENCES: readonly ExplorerResidence[] = [
  {
    id: 'studio',
    label: 'Studio',
    title: 'Studio Apartment',
    detail: 'A compact open-plan home with a private bathroom, built-in storage and balcony.',
    sizeSqFt: 426,
    priceUnitId: 'apartments-0',
    cutaway: '/assets/aureum/approved/residences/aureum-studio-cutaway.webp',
    cutawayAlt: 'Representative isometric cutaway of an Aureum studio apartment',
    rooms: [
      {
        id: 'living-kitchen',
        label: 'Living & kitchen',
        description: 'The lounge, dining and open kitchen are arranged as one connected everyday space.',
        image: '/assets/aureum/approved/residences/aureum-lounge-1.webp',
        imageAlt: 'Aureum apartment lounge with open kitchen',
        imagePosition: 'center',
        hotspot: { x: 31, y: 66 },
      },
      {
        id: 'sleeping-zone',
        label: 'Sleeping zone',
        description: 'Built-in wardrobes and a full bedroom setting make the studio feel composed rather than temporary.',
        image: '/assets/aureum/approved/residences/aureum-bedroom-1.webp',
        imageAlt: 'Aureum apartment bedroom with built-in wardrobes',
        imagePosition: 'center',
        hotspot: { x: 53, y: 45 },
      },
      {
        id: 'arrival',
        label: 'Private arrival',
        description: 'Hotel-style residential corridors lead to numbered, back-lit apartment entrances.',
        image: '/assets/aureum/approved/residences/aureum-corridor-1.webp',
        imageAlt: 'Hotel-style residential corridor at Aureum',
        imagePosition: 'center',
        hotspot: { x: 77, y: 68 },
      },
    ],
  },
  {
    id: 'two-bedroom',
    label: '2 Bedroom',
    title: 'Two-Bedroom Apartment',
    detail: 'Two bedrooms frame a generous living and dining area designed for family life.',
    sizeSqFt: 1103,
    priceUnitId: 'apartments-5',
    cutaway: '/assets/aureum/approved/residences/aureum-two-bed-cutaway.webp',
    cutawayAlt: 'Representative isometric cutaway of an Aureum two-bedroom apartment',
    rooms: [
      {
        id: 'living-dining',
        label: 'Living & dining',
        description: 'A generous shared space brings the lounge, dining table and kitchen together.',
        image: '/assets/aureum/approved/residences/aureum-lounge-2.webp',
        imageAlt: 'Aureum two-bedroom apartment living area',
        imagePosition: 'center',
        hotspot: { x: 62, y: 72 },
      },
      {
        id: 'primary-bedroom',
        label: 'Primary bedroom',
        description: 'A private bedroom with built-in storage, media wall and its own bathroom.',
        image: '/assets/aureum/approved/residences/aureum-bedroom-2.webp',
        imageAlt: 'Aureum apartment primary bedroom with media wall',
        imagePosition: 'center',
        hotspot: { x: 59, y: 45 },
      },
      {
        id: 'arrival',
        label: 'Residential corridor',
        description: 'A quiet shared corridor separates the residential arrival from the public mall experience.',
        image: '/assets/aureum/approved/residences/aureum-corridor-2.webp',
        imageAlt: 'Aureum residential corridor with numbered apartment entrances',
        imagePosition: 'center',
        hotspot: { x: 31, y: 79 },
      },
    ],
  },
];

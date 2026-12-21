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

export type ExplorerCategory = 'residences' | 'mall' | 'hotel';

export type ExplorerZone = {
  id: Exclude<ExplorerCategory, 'residences'>;
  label: string;
  title: string;
  summary: string;
  /** Outline of this part of the building on the tower render, as [x, y] image percentages. */
  outline: readonly (readonly [number, number])[];
  levels: readonly { name: string; detail: string; href?: string }[];
  note?: string;
};

/** The non-residential parts of the building, taken from the building levels in project-facts. */
export const EXPLORER_ZONES: readonly ExplorerZone[] = [
  {
    id: 'mall',
    label: 'Mall',
    title: 'Aureum Mall',
    summary: 'Four retail levels around a glass atrium, from large-format shops to the food court.',
    outline: [[20.3, 60], [43.5, 51.5], [58, 47.5], [76.5, 58.5], [76.5, 83], [20.5, 83]],
    levels: [
      { name: 'Third floor', detail: 'Food court, playland and trampoline park', href: '/food-court' },
      { name: 'Second floor', detail: 'Shops and kiosks around the atrium', href: '/commercial-shops' },
      { name: 'First floor', detail: 'Shops, kiosks and a grocery store', href: '/commercial-shops/first-floor' },
      { name: 'Ground floor', detail: 'Large-format retail and the central atrium', href: '/commercial-shops/ground-floor' },
    ],
  },
  {
    id: 'hotel',
    label: 'Hotel',
    title: 'Aureum Hotel',
    summary: 'A luxury hotel with its own entrance lobby, beside the residential tower.',
    outline: [[50.8, 24.5], [54.5, 22.3], [73.5, 29.5], [73.5, 51], [58, 47.5], [50.8, 50]],
    levels: [],
    note: 'The hotel is planned and subject to developer confirmation.',
  },
];

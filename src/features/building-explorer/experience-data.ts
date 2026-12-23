import { D5_VIRTUAL_TOURS } from '@/features/immersive-media/data';
import { ACCESS } from '@/lib/project-facts';
import { formatLakhCrore, formatPKR, startingPrice, unitsForTables } from '@/features/payment-plans/units';

export type ExplorerFloor = {
  number: number;
  /** Top of the floor's slab at the glass corner column, in % of the image height. */
  top: number;
  /** How much higher the slab's top edge is at the far right of the facade, from perspective. */
  rise: number;
  /** The same for the slab's bottom edge (the next floor down's rise). */
  bottomRise: number;
};

/** One picture in the scene viewer: a room, or a space in another part of the building. */
export type ExplorerScene = {
  id: string;
  label: string;
  description: string;
  image: string;
  imageAlt: string;
  /** Room size as printed on the approved floor plan, where the plan gives one. */
  size?: string;
  /** Optional interactive 360° tour (D5 Showreel) that the viewer can load on request. */
  tour?: string;
};

export type ExplorerRoom = ExplorerScene & {
  imagePosition?: string;
  hotspot: { x: number; y: number };
};

export type ExplorerResidence = {
  id: 'studio' | 'one-bedroom' | 'two-bedroom' | 'two-bedroom-inner';
  /** The matching entry in APARTMENT_TYPES (project facts), for its "ideal for" line. */
  typeId: 'studio' | 'one-bedroom' | 'two-bedroom';
  label: string;
  title: string;
  detail: string;
  /** Size of the home drawn in the cutaway. Every size on offer is in RESIDENCE_SIZES. */
  layoutSqFt: number;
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
    detail: 'An entry lobby with kitchenette, a bathroom, one main room and a balcony facing the open-to-sky central atrium.',
    layoutSqFt: 426,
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
        label: 'Main room',
        description: 'One main room holds the bed, built-in wardrobes and seating, with the balcony beyond.',
        size: '14′0″ × 12′4″',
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
    layoutSqFt: 658,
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
        hotspot: { x: 64, y: 71 },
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
    layoutSqFt: 1103,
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
    label: '2 Bed + servant',
    title: 'Two-Bedroom + Servant Room',
    detail: 'Two bedrooms with their own bathrooms, a dining area, lounge, kitchen and an 8′ × 8′ servant room with its own bath.',
    layoutSqFt: 1381,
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
        hotspot: { x: 51, y: 82 },
      },
    ],
  },
];

export type ExplorerCategory = 'residences' | 'offices' | 'mall' | 'arrival' | 'hotel';

export type ExplorerZone = {
  id: Exclude<ExplorerCategory, 'residences'>;
  label: string;
  title: string;
  summary: string;
  /** Outline of this part of the building on the tower render, as [x, y] image percentages. */
  outline: readonly (readonly [number, number])[];
  levels: readonly { name: string; detail: string; href?: string }[];
  /** Pictures shown in the scene viewer from the card. `spot` pins a numbered marker on the tower render. */
  gallery: readonly (ExplorerScene & { spot?: readonly [number, number]; sub?: string })[];
  /** Where the camera moves on the tower render: zoom past cover, and the focus point as 0–1 of the image. */
  camera: { zoom: number; x: number; y: number };
  link?: { label: string; href: string };
  note?: string;
  /** Headline numbers for buyers, from the published price list. */
  facts?: readonly { value: string; label: string }[];
};

/** Lowest published price in one payment table, the way buyers say it: "PKR 86.0 lakh". */
function fromPrice(tableId: string) {
  const price = startingPrice([tableId]);
  return price ? `PKR ${formatLakhCrore(price)}` : 'On request';
}

/** Lowest published rate per sq ft in one payment table. */
function fromRate(tableId: string) {
  return formatPKR(Math.min(...unitsForTables([tableId]).map((unit) => unit.row.ratePerSqFt)));
}

/** The contact shown to customers for calls and WhatsApp. */
export const SALES_CONTACT = { name: 'Mr. Waqas', role: 'CEO', phone: '+92 322 5551121' } as const;

export const CATEGORY_CHARGE_NOTE = 'A 10% category charge applies in addition.';
export const APARTMENT_TERMS = '4.5-year plan. Indicative possession about 3.5 years, not guaranteed.';

const A = '/assets/aureum/approved';
const tour = (id: (typeof D5_VIRTUAL_TOURS)[number]['id']) => D5_VIRTUAL_TOURS.find((item) => item.id === id)?.url;

/** The other parts of the building. Facts come from BUILDING_LEVELS in project-facts. */
export const EXPLORER_ZONES: readonly ExplorerZone[] = [
  {
    id: 'offices',
    label: 'Offices',
    camera: { zoom: 1.55, x: 0.22, y: 0.32 },
    title: 'Corporate offices',
    summary: 'Full-glass corporate offices on floors 6 to 12, facing Lahore Ring Road.',
    outline: [[21.1, 29.6], [23.8, 29.6], [36, 17.5], [50.3, 19.5], [50.3, 50], [23.8, 58], [21.1, 58]],
    levels: [
      { name: 'Own entrance', detail: 'Separate office entrance lobby and dedicated lifts' },
      { name: 'Office sizes', detail: 'Ask us for the latest available sizes' },
      { name: 'Membership', detail: 'Amenities membership for owners, as set out in the purchase agreement' },
    ],
    gallery: [
      { id: 'office-workspace', spot: [30, 36], sub: '8K 360° view', label: 'Open workspace', description: 'Open-plan workspace for corporate tenants. Open the 360° view to look around in 8K.', image: `${A}/offices/aureum-office-workspace.webp`, imageAlt: 'Aureum open-plan office workspace', tour: tour('office-360') },
      { id: 'office-reception', spot: [34, 50], sub: 'Tenant arrival', label: 'Office reception', description: 'A bright reception and arrival for corporate tenants.', image: `${A}/offices/aureum-office-reception.webp`, imageAlt: 'Aureum corporate office reception' },
      { id: 'office-open-plan', spot: [27, 42], sub: 'Planted open floor', label: 'Open-plan floor', description: 'An open-plan office floor with planters, focus pods and city light.', image: `${A}/offices/aureum-office-open-plan.webp`, imageAlt: 'Aureum open-plan office floor' },
      { id: 'office-lounge', sub: 'Breakout and focus', label: 'Office lounge', description: 'A breakout lounge beside private desks and shelving.', image: `${A}/offices/aureum-office-lounge.webp`, imageAlt: 'Aureum office lounge' },
      { id: 'business-lounge', sub: 'Shared reception', label: 'Business lounge', description: 'The Aureum Business Lounge reception for tenants and their guests.', image: `${A}/offices/aureum-business-lounge.webp`, imageAlt: 'Aureum Business Lounge reception' },
    ],
    link: { label: 'Corporate offices', href: '/corporate-offices' },
    facts: [
      { value: fromRate('offices'), label: 'per sq ft' },
      { value: '10% + 15%', label: 'booking, confirmation' },
      { value: '55 × 1%', label: 'monthly, 20% at end' },
    ],
    note: `${CATEGORY_CHARGE_NOTE} ${APARTMENT_TERMS}`,
  },
  {
    id: 'mall',
    label: 'Mall',
    camera: { zoom: 1.12, x: 0.45, y: 0.72 },
    title: 'Aureum Mall',
    summary: 'Four retail levels around a glass atrium, from large-format shops to the food court, playland and trampoline park.',
    outline: [[20.3, 60], [43.5, 51.5], [58, 47.5], [76.5, 58.5], [76.5, 83], [20.5, 83]],
    levels: [
      { name: 'Third floor', detail: '28 food-court units, most 301 sq ft, beside the playland and trampoline park. 25 ft high', href: '/food-court' },
      { name: 'Second floor', detail: '57 numbered shops, including small units. 18 ft high', href: '/commercial-shops' },
      { name: 'First floor', detail: '42 shops, kiosks and a grocery store. 18 ft high', href: '/commercial-shops/first-floor' },
      { name: 'Ground floor', detail: 'Large-format retail and the central atrium. 26 ft high, prices on request', href: '/commercial-shops/ground-floor' },
      { name: 'Basements', detail: 'Two levels of car and bike parking' },
    ],
    gallery: [
      { id: 'mall-atrium', spot: [52, 66], sub: 'Under the glass', label: 'Central atrium', description: 'The glass atrium at the heart of the mall, with escalators to every retail level.', image: `${A}/mall/aureum-mall-atrium.webp`, imageAlt: 'Aureum Mall central atrium' },
      { id: 'atrium-above', sub: 'Escalators from the top', label: 'Atrium from above', description: 'Looking down the atrium through the crossing escalators to the ground floor.', image: `${A}/mall/aureum-atrium-escalators-above.webp`, imageAlt: 'Aureum atrium escalators seen from above' },
      { id: 'playland', spot: [44, 60], sub: '11,948 sq ft · 360°', label: 'Playland', description: 'An 11,948 sq ft family playland on the third floor. Open the 360° view to look around in 8K.', image: `${A}/leisure/aureum-playland-1.webp`, imageAlt: 'Aureum indoor playland', tour: tour('playland-360') },
      { id: 'trampoline', spot: [36, 62], sub: '6,329 sq ft · 360°', label: 'Trampoline park', description: 'A 6,329 sq ft trampoline park beside the playland. Open the 360° view to look around.', image: `${A}/leisure/aureum-trampoline-park.webp`, imageAlt: 'Aureum trampoline park', tour: tour('trampoline-360') },
      { id: 'fun-world', spot: [60, 62], sub: 'Arcade and games', label: 'Fun World arcade', description: 'An arcade of classic and modern games beside the playland on the third floor.', image: `${A}/leisure/aureum-fun-world-arcade.webp`, imageAlt: 'Aureum Fun World arcade' },
      { id: 'food-court', spot: [66, 58], sub: 'Third floor dining', label: 'Food court', description: 'The third-floor food court with family dining.', image: `${A}/mall/aureum-food-court.webp`, imageAlt: 'Aureum food court' },
      { id: 'mall-shopfronts', spot: [27, 74], sub: 'Marble walkways', label: 'Shopfronts', description: 'Branded shopfronts and kiosks along bright marble walkways.', image: `${A}/mall/aureum-mall-shopfronts.webp`, imageAlt: 'Aureum Mall shopfronts' },
      { id: 'mall-escalators', spot: [57, 74], sub: 'Every retail level', label: 'Escalators', description: 'Escalators and travelators link the retail floors.', image: `${A}/mall/aureum-mall-escalators.webp`, imageAlt: 'Aureum Mall escalators' },
      { id: 'parking', spot: [24, 79], sub: 'Two basements', label: 'Basement parking', description: 'Two basement levels of car and bike parking.', image: `${A}/parking/aureum-basement-parking.webp`, imageAlt: 'Aureum basement parking' },
    ],
    link: { label: 'Shops', href: '/commercial-shops' },
    facts: [
      { value: fromPrice('first-floor-shops'), label: '1st-floor shops from' },
      { value: fromPrice('second-floor-shops'), label: '2nd-floor shops from' },
      { value: fromPrice('food-court'), label: 'food court from' },
    ],
    note: `3.5-year plan: 10% booking, 15% confirmation, 42 monthly instalments of 1%, 13% half-yearly, 20% on completion. ${CATEGORY_CHARGE_NOTE} Indicative possession about 2.5 years, not guaranteed. Permitted use is confirmed by the Aureum team.`,
  },
  {
    id: 'arrival',
    label: 'Arrival',
    camera: { zoom: 1.5, x: 0.5, y: 0.72 },
    title: 'The arrival',
    summary: 'The glass atrium entrance on the Ring Road Interchange frontage.',
    outline: [[43.5, 51.5], [50.5, 48.2], [58, 47.5], [57.2, 84], [45.3, 84]],
    levels: [
      { name: 'Address', detail: 'Bahria Town Ring Road Interchange, SL-3, Lahore' },
      ...ACCESS.map((item) => ({ name: item.title, detail: item.detail })),
    ],
    gallery: [
      { id: 'atrium-close', spot: [52.5, 79], sub: 'Main entrance', label: 'Glass atrium', description: 'The faceted glass atrium that marks the main entrance.', image: `${A}/renders/aureum-glass-atrium-close.jpg`, imageAlt: 'Close view of the Aureum glass atrium' },
      { id: 'glass-crown', sub: 'Looking up', label: 'Under the glass crown', description: 'The faceted glass crown over the atrium, seen from inside.', image: `${A}/mall/aureum-atrium-glass-crown.webp`, imageAlt: 'Inside the Aureum glass crown' },
      { id: 'crown-aerial', sub: 'At dusk', label: 'The crown at dusk', description: 'The glass crown and Aureum Mall sign at dusk, from above.', image: `${A}/renders/aureum-atrium-crown-aerial.webp`, imageAlt: 'Aureum glass crown at dusk from above' },
      { id: 'main-road', spot: [40, 82.5], sub: 'Ring Road frontage', label: 'From the main road', description: 'Aureum seen from the main road at the Ring Road Interchange.', image: `${A}/renders/aureum-main-road-view.jpg`, imageAlt: 'Aureum from the main road' },
      { id: 'front-day', sub: 'Full elevation', label: 'The front by day', description: 'The full front of the mall, residences and hotel in daylight.', image: `${A}/renders/aureum-exterior-day-wide.jpg`, imageAlt: 'Aureum front elevation by day' },
      { id: 'atrium-aerial', spot: [56, 51], sub: 'Atrium and drop-off', label: 'From above', description: 'An aerial view of the atrium and the drop-off.', image: `${A}/renders/aureum-glass-atrium-aerial.jpg`, imageAlt: 'Aerial view of the Aureum atrium and drop-off' },
    ],
    link: { label: 'Location', href: '/location' },
  },
  {
    id: 'hotel',
    label: 'Hotel',
    camera: { zoom: 1.5, x: 0.68, y: 0.4 },
    title: 'Aureum Hotel',
    summary: 'A luxury hotel with its own entrance lobby, beside the residential tower.',
    outline: [[50.8, 24.5], [54.5, 22.3], [73.5, 29.5], [73.5, 51], [58, 47.5], [50.8, 50]],
    levels: [{ name: 'Entrance', detail: 'Its own lobby, separate from the mall and residences' }],
    gallery: [
      { id: 'hotel-lobby', spot: [63, 36], sub: 'Double-height arrival', label: 'Hotel lobby', description: 'The double-height lobby with the Aureum Hotel reception, chandeliers and garden lounge.', image: `${A}/hotel/aureum-hotel-lobby.webp`, imageAlt: 'Aureum Hotel lobby and reception' },
      { id: 'hotel-suite', spot: [68, 44], sub: 'City views', label: 'Suite lounge', description: 'A suite living room with floor-to-ceiling glass over the city.', image: `${A}/hotel/aureum-hotel-suite-lounge.webp`, imageAlt: 'Aureum Hotel suite lounge' },
      { id: 'hotel-corridor', sub: 'Guest floors', label: 'Guest corridor', description: 'Guest-floor corridors in walnut, marble and brass.', image: `${A}/hotel/aureum-hotel-corridor.webp`, imageAlt: 'Aureum Hotel guest corridor' },
      { id: 'hotel-pantry', sub: 'In-suite bar', label: 'Suite pantry', description: 'An in-suite pantry and bar with Aureum Hotel amenities.', image: `${A}/hotel/aureum-hotel-suite-pantry.webp`, imageAlt: 'Aureum Hotel suite pantry' },
      { id: 'hotel-day', spot: [81, 76], sub: 'Hotel entrance', label: 'The hotel by day', description: 'The full front, with the hotel beside the residential tower and its own entrance.', image: `${A}/renders/aureum-exterior-day-wide.jpg`, imageAlt: 'Aureum front with the hotel block by day' },
    ],
    link: { label: 'Ask about the hotel', href: '/contact' },
    note: 'The hotel is planned and subject to developer confirmation.',
  },
];

/** The approved typical residential floor (6th to 12th), shown from the residence view. */
export const EXPLORER_FLOOR_PLATE = {
  image: '/assets/aureum/approved/floor-plans/aureum-residential-floor-plan-2026-v2.webp',
  imageAlt: 'Typical Aureum residential floor: apartments around an open-to-sky courtyard, the residents\u2019 entrance lobby and the offices',
  aspectRatio: 3060 / 2318,
} as const;

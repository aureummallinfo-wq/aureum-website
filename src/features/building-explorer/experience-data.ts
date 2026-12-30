import { D5_VIRTUAL_TOURS } from '@/features/immersive-media/data';
import { ONE_BED_IMAGES, STUDIO_IMAGES, TWO_BED_IMAGES, TWO_BED_SERVANT_IMAGES } from '@/features/project-showcase/images';
import { ACCESS } from '@/lib/project-facts';
import { formatLakhCrore, formatPKR, startingPrice, unitsForTables } from '@/features/payment-plans/units';
import type { HomePlan } from './home-plans';
import { floorAnchor, floorOutline, WING_RIGHT, zoneOutline, type Outline } from './tower-geometry';

export type ExplorerFloor = {
  number: number;
  /** The floor's shape on the tower render, as [x, y] image percentages. */
  outline: Outline;
  /** Where the line from the floor to its card starts, in the same units. */
  anchor: readonly [number, number];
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
  /** The same home seen straight from above, where that render exists. */
  fromAbove?: HomePlan;
  rooms: readonly ExplorerRoom[];
};

/**
 * The tower render used in step 1. Where each storey sits on it is measured in `tower-geometry.ts`.
 *
 * The render shows nine storeys above the four-level mall: floors 4 to 12, so floors 6–12 are the
 * top seven of them.
 */
export const EXPLORER_TOWER = {
  image: '/assets/aureum/approved/renders/aureum-exterior-evening-v2.jpg',
  imageAlt: 'Aureum Residences tower above Aureum Mall at dusk, with the hotel to the right',
  /** Intrinsic aspect ratio of the render (4688 × 3125). */
  aspectRatio: 4688 / 3125,
  /** Horizontal focus used when the stage crops the image on narrow screens (0 left, 1 right). */
  narrowFocusX: 0.3,
  /** Left edge of the floor card, just past the residential wing. */
  cardLeft: WING_RIGHT + 2.2,
} as const;

export const EXPLORER_FLOORS: readonly ExplorerFloor[] = [12, 11, 10, 9, 8, 7, 6].map((number) => ({
  number,
  outline: floorOutline(number),
  anchor: floorAnchor(number),
}));

const picture = ({ src, alt }: { src: string; alt: string }) => ({ image: src, imageAlt: alt });

const fromAbove = (file: string, ratio: number, spots: HomePlan['spots']): HomePlan => ({
  image: `/assets/aureum/approved/residences/${file}-from-above.webp`,
  ratio,
  spots,
});

/** Each home shows only its own pictures; none is shared with another home (checked in residence-sizes.test.ts). */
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
    fromAbove: fromAbove('studio/aureum-studio', 1296 / 2200, [[33, 72], [67, 44], [30, 30]]),
    rooms: [
      {
        id: 'kitchen',
        label: 'Kitchen & arrival',
        description: 'The front door opens beside the kitchen, with the whole studio in view.',
        ...picture(STUDIO_IMAGES.wholeRoom),
        hotspot: { x: 47, y: 73 },
      },
      {
        id: 'sleeping-zone',
        label: 'Main room',
        description: 'One main room holds the bed and seating, with the kitchen a few steps away.',
        size: '14′0″ × 12′4″',
        ...picture(STUDIO_IMAGES.bed),
        hotspot: { x: 50, y: 39 },
      },
      {
        id: 'seating',
        label: 'Seating corner',
        description: 'An armchair beside the window faces the media wall, with the balcony beyond.',
        ...picture(STUDIO_IMAGES.seating),
        hotspot: { x: 26, y: 44 },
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
    cutaway: '/assets/aureum/approved/residences/one-bed/aureum-one-bed-cutaway.webp',
    cutawayAlt: 'Representative isometric cutaway of an Aureum one-bedroom apartment',
    cutawayRatio: 2920 / 2824,
    visual: '3d',
    fromAbove: fromAbove('one-bed/aureum-one-bed', 858 / 2200, [[30, 63], [33, 39], [79, 78]]),
    rooms: [
      {
        id: 'lounge',
        label: 'Lounge & kitchen',
        description: 'The lounge opens onto the kitchen, so cooking and living share one space.',
        size: '14′1½″ × 17′6″',
        ...picture(ONE_BED_IMAGES.loungeKitchen),
        hotspot: { x: 37, y: 54 },
      },
      {
        id: 'bedroom',
        label: 'Bedroom',
        description: 'A separate bedroom with a built-in wardrobe, its own bathroom and the balcony beyond.',
        size: '14′1½″ × 12′0″',
        ...picture(ONE_BED_IMAGES.bedroom),
        hotspot: { x: 56, y: 36 },
      },
      {
        id: 'seating',
        label: 'Seating area',
        description: 'A corner sofa and coffee table sit at the front of the lounge.',
        ...picture(ONE_BED_IMAGES.seating),
        hotspot: { x: 40, y: 79 },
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
    cutaway: '/assets/aureum/approved/floor-plans/homes/aureum-1103-sq-ft-plan.webp',
    cutawayAlt: 'Approved floor plan of the 1,103 sq ft Aureum two-bedroom apartment, with room sizes',
    cutawayRatio: 1800 / 1322,
    visual: 'plan',
    rooms: [
      {
        id: 'living-dining',
        label: 'Living & dining',
        description: 'A generous shared space brings the lounge, dining table and kitchen together. Representative finishes.',
        size: '19′9″ × 15′0″',
        ...picture(TWO_BED_IMAGES.lounge),
        hotspot: { x: 35, y: 36 },
      },
      {
        id: 'primary-bedroom',
        label: 'Primary bedroom',
        description: 'A private bedroom with its own balcony, shown with built-in storage. Representative finishes.',
        size: '14′10″ × 12′0″',
        ...picture(TWO_BED_IMAGES.bedroom),
        hotspot: { x: 24, y: 90 },
      },
      {
        id: 'media-wall',
        label: 'Bedroom media wall',
        description: 'The wall facing the bed holds the screen and a floating console. Representative finishes.',
        ...picture(TWO_BED_IMAGES.mediaWall),
        hotspot: { x: 29, y: 57 },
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
    cutaway: '/assets/aureum/approved/residences/two-bed-servant/aureum-two-bed-servant-cutaway.webp',
    cutawayAlt: 'Representative isometric cutaway of an Aureum two-bedroom apartment with servant room',
    cutawayRatio: 2796 / 2558,
    visual: '3d',
    fromAbove: fromAbove('two-bed-servant/aureum-two-bed-servant', 1734 / 2200, [[71, 76], [20, 40], [17, 70]]),
    rooms: [
      {
        id: 'living-dining',
        label: 'Lounge & dining',
        description: 'The dining area and lounge share one bright space beside the kitchen.',
        size: 'Lounge 15′10½″ × 9′0″ · Dining 15′10½″ × 8′6″',
        ...picture(TWO_BED_SERVANT_IMAGES.loungeDining),
        hotspot: { x: 52, y: 72 },
      },
      {
        id: 'bedroom',
        label: 'Bedrooms',
        description: 'Two matching bedrooms, each with a built-in wardrobe, its own bathroom and a balcony.',
        size: '14′1½″ × 12′0″ each',
        ...picture(TWO_BED_SERVANT_IMAGES.bedrooms),
        hotspot: { x: 42, y: 34 },
      },
      {
        id: 'kitchen',
        label: 'Kitchen',
        description: 'A separate L-shaped kitchen beside the servant room and its bath.',
        size: '7′0″ × 9′1½″',
        ...picture(TWO_BED_SERVANT_IMAGES.kitchen),
        hotspot: { x: 26, y: 42 },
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
  outline: Outline;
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
    outline: zoneOutline('offices'),
    levels: [
      { name: 'Own entrance', detail: 'Separate office entrance lobby and dedicated lifts' },
      { name: 'Office sizes', detail: 'Ask us for the latest available sizes' },
      { name: 'Membership', detail: 'Amenities membership for owners, as set out in the purchase agreement' },
    ],
    gallery: [
      { id: 'office-open-plan', spot: [27, 42], sub: '8K 360° view', label: 'Open-plan floor', description: 'An open-plan office floor with planters and city light. Open the 360° view to look around in 8K.', image: `${A}/offices/aureum-office-open-plan-v2.webp`, imageAlt: 'Aureum open-plan office floor', tour: tour('office-360') },
      { id: 'office-workstations', spot: [30, 36], sub: 'Beside the glass', label: 'Workstations', description: 'Rows of desks beside full-height windows.', image: `${A}/offices/aureum-office-workstations.webp`, imageAlt: 'Aureum office workstations beside full-height windows' },
      { id: 'office-focus-pods', spot: [34, 50], sub: 'Quiet calls', label: 'Focus pods', description: 'Upholstered pods for calls and focused work beside the open floor.', image: `${A}/offices/aureum-office-focus-pods.webp`, imageAlt: 'Focus pods beside the Aureum office floor' },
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
    outline: zoneOutline('mall'),
    levels: [
      { name: 'Third floor', detail: '28 food-court units, most 301 sq ft, beside the playland and trampoline park. 25 ft high', href: '/food-court' },
      { name: 'Second floor', detail: '57 numbered shops, including small units. 18 ft high', href: '/commercial-shops' },
      { name: 'First floor', detail: '42 shops, kiosks and a grocery store. 18 ft high', href: '/commercial-shops/first-floor' },
      { name: 'Ground floor', detail: 'Large-format retail and the central atrium. 26 ft high, prices on request', href: '/commercial-shops/ground-floor' },
      { name: 'Basements', detail: 'Two levels of car and bike parking' },
    ],
    gallery: [
      { id: 'mall-atrium', spot: [52, 66], sub: 'Under the glass', label: 'Central atrium', description: 'The glass atrium at the heart of the mall, with escalators to every retail level.', image: `${A}/mall/aureum-mall-atrium-v2.webp`, imageAlt: 'Aureum Mall central atrium' },
      { id: 'atrium-above', sub: 'Escalators from the top', label: 'Atrium from above', description: 'Looking down the atrium through the crossing escalators to the ground floor.', image: `${A}/mall/aureum-atrium-escalators-above.webp`, imageAlt: 'Aureum atrium escalators seen from above' },
      { id: 'mall-shopfronts', spot: [27, 68], sub: 'Second floor · 360°', label: 'Second floor shopping area', description: 'Glass shopfronts along bright marble walkways on the second floor. Open the 360° view to look around.', image: `${A}/mall/aureum-mall-shopfronts-v2.webp`, imageAlt: 'Aureum Mall shopfronts along a marble walkway', tour: tour('second-floor-shopping-360') },
      { id: 'playland', spot: [44, 60], sub: '11,948 sq ft · 360°', label: 'Playland', description: 'An 11,948 sq ft family playland on the third floor. Open the 360° view to look around in 8K.', image: `${A}/leisure/aureum-playland-1.webp`, imageAlt: 'Aureum indoor playland', tour: tour('playland-360') },
      { id: 'trampoline', spot: [36, 62], sub: '6,329 sq ft · 360°', label: 'Trampoline park', description: 'A 6,329 sq ft trampoline park beside the playland. Open the 360° view to look around.', image: `${A}/leisure/aureum-trampoline-park.webp`, imageAlt: 'Aureum trampoline park', tour: tour('trampoline-360') },
      { id: 'fun-world', spot: [60, 62], sub: 'Arcade and games', label: 'Fun World arcade', description: 'An arcade of classic and modern games beside the playland on the third floor.', image: `${A}/leisure/aureum-fun-world-arcade.webp`, imageAlt: 'Aureum Fun World arcade' },
      { id: 'food-court', spot: [66, 58], sub: 'Third floor dining', label: 'Food court', description: 'The third-floor food court with family dining.', image: `${A}/mall/aureum-food-court-v2.webp`, imageAlt: 'Aureum food court' },
      { id: 'mall-escalators', spot: [57, 74], sub: 'Every retail level', label: 'Escalators', description: 'Escalators and travelators link the retail floors.', image: `${A}/mall/aureum-mall-escalators-v2.webp`, imageAlt: 'Aureum Mall escalators' },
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
    outline: zoneOutline('arrival'),
    levels: [
      { name: 'Address', detail: 'Bahria Town Ring Road Interchange, SL-3, Lahore' },
      ...ACCESS.map((item) => ({ name: item.title, detail: item.detail })),
    ],
    gallery: [
      { id: 'atrium-close', spot: [52.5, 79], sub: 'Main entrance', label: 'Glass atrium', description: 'The faceted glass atrium that marks the main entrance.', image: `${A}/renders/aureum-glass-atrium-close.jpg`, imageAlt: 'Close view of the Aureum glass atrium' },
      { id: 'glass-crown', sub: 'Looking up', label: 'Under the glass crown', description: 'The faceted glass crown over the atrium, seen from inside.', image: `${A}/mall/aureum-atrium-glass-crown.webp`, imageAlt: 'Inside the Aureum glass crown' },
      { id: 'crown-aerial', sub: 'At dusk', label: 'The crown at dusk', description: 'The glass crown and Aureum Mall sign at dusk, from above.', image: `${A}/renders/aureum-atrium-crown-aerial.webp`, imageAlt: 'Aureum glass crown at dusk from above' },
      { id: 'main-road', spot: [40, 82.5], sub: 'Ring Road frontage', label: 'From the main road', description: 'Aureum seen from the main road at the Ring Road Interchange.', image: `${A}/renders/aureum-main-road-view-v2.jpg`, imageAlt: 'Aureum from the main road' },
      { id: 'front-day', sub: 'Full elevation', label: 'The front by day', description: 'The full front of the mall, residences and hotel in daylight.', image: `${A}/renders/aureum-exterior-day-wide-v2.jpg`, imageAlt: 'Aureum front elevation by day' },
      { id: 'atrium-aerial', spot: [56, 51], sub: 'Atrium and drop-off', label: 'From above', description: 'An aerial view of the atrium and the drop-off.', image: `${A}/renders/aureum-glass-atrium-aerial-v2.jpg`, imageAlt: 'Aerial view of the Aureum atrium and drop-off' },
    ],
    link: { label: 'Location', href: '/location' },
  },
  {
    id: 'hotel',
    label: 'Hotel',
    camera: { zoom: 1.5, x: 0.68, y: 0.4 },
    title: 'Aureum Hotel',
    summary: 'A luxury hotel with its own entrance lobby, beside the residential tower.',
    outline: zoneOutline('hotel'),
    levels: [{ name: 'Entrance', detail: 'Its own lobby, separate from the mall and residences' }],
    gallery: [
      { id: 'hotel-lobby', spot: [63, 36], sub: 'Double-height arrival', label: 'Hotel lobby', description: 'The double-height lobby with the Aureum Hotel reception, chandeliers and garden lounge.', image: `${A}/hotel/aureum-hotel-lobby.webp`, imageAlt: 'Aureum Hotel lobby and reception' },
      { id: 'hotel-suite', spot: [68, 44], sub: 'City views', label: 'Suite lounge', description: 'A suite living room with floor-to-ceiling glass over the city.', image: `${A}/hotel/aureum-hotel-suite-lounge.webp`, imageAlt: 'Aureum Hotel suite lounge' },
      { id: 'hotel-corridor', sub: 'Guest floors', label: 'Guest corridor', description: 'Guest-floor corridors in walnut, marble and brass.', image: `${A}/hotel/aureum-hotel-corridor.webp`, imageAlt: 'Aureum Hotel guest corridor' },
      { id: 'hotel-pantry', sub: 'In-suite bar', label: 'Suite pantry', description: 'An in-suite pantry and bar with Aureum Hotel amenities.', image: `${A}/hotel/aureum-hotel-suite-pantry.webp`, imageAlt: 'Aureum Hotel suite pantry' },
      { id: 'hotel-day', spot: [81, 76], sub: 'Hotel entrance', label: 'The hotel by day', description: 'The full front, with the hotel beside the residential tower and its own entrance.', image: `${A}/renders/aureum-exterior-day-wide-v2.jpg`, imageAlt: 'Aureum front with the hotel block by day' },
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

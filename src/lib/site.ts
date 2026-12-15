export const SITE = {
  name: 'Aureum Mall & Residences',
  tagline: 'Live, work, shop, dine, and unwind—everything comes together at Aureum Mall & Residences.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://aureummall.info',
  email: 'hello@aureummall.info',
  phoneDisplay: '(0322) 555 1121',
  phoneE164: '+923225551121',
  /** WhatsApp number in international format without "+" (used for wa.me links). */
  whatsappNumber: '923225551121',
  location: 'Bahria Town, Ring Road Interchange, Lahore',
  address: {
    streetAddress: 'Ring Road Interchange, Bahria Town',
    addressLocality: 'Lahore',
    addressRegion: 'Punjab',
    addressCountry: 'PK',
  },
  salesOfficeHours: {
    label: 'Saturday–Thursday, 11:00 AM–8:00 PM PKT; Friday closed',
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    opens: '11:00',
    closes: '20:00',
  },
  social: {
    facebook: 'https://www.facebook.com/aureummall',
    instagram: 'https://www.instagram.com/aureum.mall',
    youtube: 'https://www.youtube.com/@AureumMall',
  },
  /** Google Maps place search for the project, as used on aureummall.info. */
  mapEmbedUrl: 'https://maps.google.com/maps?q=Aureum%20Mall%20And%20Residencies&t=m&z=15&output=embed&iwloc=near',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Aureum+Mall+And+Residencies+Bahria+Town+Lahore',
} as const;

export const EXPLORE_NAV = [
  {
    href: '/gallery',
    label: 'Gallery',
    detail: 'Visual gallery and architectural renders',
  },
  {
    href: '/immersive-media#virtual-tour',
    label: '360° Tour',
    detail: 'Interactive virtual walkthrough of Aureum',
  },
  {
    href: '/apartments',
    label: 'Apartments',
    detail: 'Explore Studio, 1 Bed, 2 Bed and Signature Glass residences',
  },
  {
    href: '/building-explorer',
    label: 'Interactive Explorer',
    detail: 'Select a residential floor and step inside representative layouts',
  },
  {
    href: '/corporate-offices',
    label: 'Corporate Offices',
    detail: 'Explore flexible full-glass office spaces',
  },
  {
    href: '/news',
    label: 'Blogs',
    detail: 'Project updates, construction news and articles',
  },
] as const;

export const PRIMARY_NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/team', label: 'Team' },
  { href: '/payment-plans', label: 'Payment Plans' },
  { href: '/explore', label: 'Explore' },
  { href: '/contact', label: 'Contact' },
] as const;

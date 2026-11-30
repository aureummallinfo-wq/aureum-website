import Image from 'next/image';
import Link from 'next/link';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SITE } from '@/lib/site';
import { MediaOpening } from '@/features/immersive-media/components/MediaOpening';
import { VIRTUAL_TOUR } from '@/features/immersive-media/data';
import { LOCATION_MAP } from '@/features/project-showcase/images';
import { AureumRouteAnimation } from './AureumRouteAnimation';
import styles from './LocationEditorial.module.css';

function LocationSection() {
  return (
    <section className={styles.location} id="trust-location-workspace" aria-labelledby="location-heading">
      <div className="container">
        <div className={styles.locationGrid}>
          <div>
            <Eyebrow>Bahria Town · Lahore</Eyebrow>
            <h2 id="location-heading">At the Ring Road interchange.</h2>
            <p>{SITE.location}. Lahore Airport is about 15 minutes away, depending on traffic.</p>
            <p>Sales office hours: {SITE.salesOfficeHours.label}.</p>
            <div className={styles.actions}>
              <ButtonLink href={SITE.directionsUrl} target="_blank" rel="noopener" variant="dark">Get directions ↗</ButtonLink>
              <Link href="/contact?intent=site_visit#enquiry">Book a site visit →</Link>
            </div>
          </div>
          <figure className="trustMapFigure" id="location-map">
            <a href={LOCATION_MAP.src} target="_blank" rel="noopener" aria-label="Open the full-size location map">
              <Image src={LOCATION_MAP.src} alt={LOCATION_MAP.alt} width={1448} height={1086} sizes="(max-width: 780px) 94vw, 60vw" />
            </a>
            <figcaption>{LOCATION_MAP.note}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

function TrustFaqSection() {
  return <section className="section trustFaqSection"><div className="container"><SectionHeading eyebrow="Clear answers" title="Everything starts with the right information." description="Quick answers about the location, the spaces available and the payment plan." /><div className="trustFaqList"><details className="trustFaqItem"><summary>Where is Aureum located?<span aria-hidden="true">+</span></summary><p>{SITE.location}</p></details><details className="trustFaqItem"><summary>What can I explore at Aureum?<span aria-hidden="true">+</span></summary><p>Aureum brings together 1 &amp; 2 bed apartments, commercial shops, corporate offices, food courts, parking and everyday amenities.</p></details><details className="trustFaqItem"><summary>Where can I see the payment plan?<span aria-hidden="true">+</span></summary><p>Visit the <Link href="/payment-plans">Payment Plans</Link> page or contact the Aureum team for the latest details.</p></details></div></div></section>;
}

export function TrustLocationExperience() {
  return (
    <>
      <MediaOpening
        eyebrow="Location · Lahore"
        title="Where Aureum meets Ring Road."
        image={{ src: VIRTUAL_TOUR.poster, alt: VIRTUAL_TOUR.posterAlt }}
        links={[
          { href: '#location-route-animation', label: 'Ring Road route animation' },
          { href: '#trust-location-workspace', label: 'Location and directions' },
          { href: '#location-map', label: 'Location map' },
        ]}
      />
      <AureumRouteAnimation />
      <LocationSection />
      <TrustFaqSection />
    </>
  );
}

import Link from 'next/link';
import { createRouteMetadata } from '@/features/content-seo/metadata';
import { BreadcrumbSchema } from '@/features/content-seo/components/BreadcrumbSchema';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ArchitectureLanding } from '@/features/site-architecture/components/ArchitectureLanding';
import { EXPLORE_NAV } from '@/lib/site';

export const metadata = createRouteMetadata('/explore');

/** The page behind the header's Explore menu, so a direct visit or a crawler gets the same links. */
export default function ExplorePage() {
  return (
    <><BreadcrumbSchema route="/explore" />
    <ArchitectureLanding
      eyebrow="Explore / Aureum"
      title="See Aureum before you visit."
      intro="Renders, 360° tours, apartment layouts, the interactive building explorer, offices and the latest project news, all in one place."
      ctaHref="/building-explorer"
      ctaLabel="Open the interactive explorer"
      summaryTitle="Every way to explore Aureum."
      summaryText="Start with the gallery or the 360° tours, then step inside the residences and offices floor by floor."
      summaryHref="/immersive-media#virtual-tour"
      summaryLabel="Take the 360° tours"
      points={['Architectural renders and project gallery', '360° views of the mall, play areas and offices', 'Studio, 1 Bed, 2 Bed and Signature Glass layouts', 'Project news and construction updates']}
    >
      <section className="section wpPropertySection">
        <div className="container">
          <SectionHeading eyebrow="Explore" title="Choose where to start." />
          <ul className="wpPropertyFeatures">
            {EXPLORE_NAV.map((item, index) => (
              <li key={item.href}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <div className="exploreLinkItem">
                  <Link href={item.href}><strong>{item.label}</strong></Link>
                  <p>{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </ArchitectureLanding>
    </>
  );
}

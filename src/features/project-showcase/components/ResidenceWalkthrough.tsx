import { SectionHeading } from '@/components/ui/SectionHeading';
import { RESIDENCE_FEATURED_VIDEOS } from '../images';

export function ResidenceWalkthrough() {
  return (
    <section className="section walkthroughSection" aria-labelledby="walkthrough-heading">
      <div className="container">
        <SectionHeading id="walkthrough-heading" eyebrow="Step inside" title="Walk through a studio." description="A short film of the studio home, from the front door to the window." />
        <ol className="walkthroughGrid">
          {RESIDENCE_FEATURED_VIDEOS.map((clip) => (
            <li key={clip.src} className="walkthroughItem">
              <div className="walkthroughMedia">
                <video src={clip.src} poster={clip.poster} controls playsInline preload="none" aria-label={clip.label} />
              </div>
              <h3>{clip.label}</h3>
              <p>{clip.detail}</p>
            </li>
          ))}
        </ol>
        <p className="showcaseNote">Interior impressions. Finishes, furniture and fit-out are illustrative.</p>
      </div>
    </section>
  );
}

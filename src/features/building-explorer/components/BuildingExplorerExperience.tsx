import { SectionHeading } from '@/components/ui/SectionHeading';
import { PriceCalculator } from '@/features/payment-plans/components/PriceCalculator';
import { ProjectDisclaimers } from '@/features/project-showcase/components/ProjectShowcase';
import { BuildingExplorer } from './BuildingExplorer';

export function BuildingExplorerExperience() {
  return (
    <>
      <BuildingExplorer />
      <section className="section calcSection" aria-labelledby="explorer-prices-heading">
        <div className="container">
          <SectionHeading
            id="explorer-prices-heading"
            eyebrow="Continue your enquiry"
            title="Build the payment plan for the residence you explored."
            description="Choose an apartment to see its current base price and every instalment, from booking to possession."
          />
          <PriceCalculator />
        </div>
      </section>
      <ProjectDisclaimers />
    </>
  );
}


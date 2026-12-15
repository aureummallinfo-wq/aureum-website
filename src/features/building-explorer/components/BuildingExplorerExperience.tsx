import { SectionHeading } from '@/components/ui/SectionHeading';
import { PriceCalculator } from '@/features/payment-plans/components/PriceCalculator';
import { ProjectDisclaimers } from '@/features/project-showcase/components/ProjectShowcase';
import { BuildingExplorer } from './BuildingExplorer';

export function BuildingExplorerExperience() {
  return (
    <>
      <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap' }}>Building Explorer</h1>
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


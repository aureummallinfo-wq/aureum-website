import { TrustLocationExperience } from '@/features/trust-location/components/TrustLocationExperience';
import { createRouteMetadata } from '@/features/content-seo/metadata';
import { PageSchemas } from '@/features/content-seo/components/PageSchemas';
export const metadata = createRouteMetadata('/location');
export default function Page(){return <><PageSchemas route="/location" /><TrustLocationExperience /></>}

import { BreadcrumbSchema } from './BreadcrumbSchema';
import { OfferSchema } from './OfferSchema';
import { VideoSchema, type VideoSchemaItem } from './VideoSchema';

type Props = {
  route: string;
  tableIds?: readonly string[];
  videos?: readonly VideoSchemaItem[];
};

export function PageSchemas({ route, tableIds, videos }: Props) {
  return (
    <>
      <BreadcrumbSchema route={route} />
      {tableIds && <OfferSchema tableIds={tableIds} />}
      {videos && <VideoSchema videos={videos} />}
    </>
  );
}

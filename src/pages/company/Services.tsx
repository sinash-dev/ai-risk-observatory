import { lazy, Suspense } from 'react';
import { PageSkeleton } from '../../components/PageSkeleton';
import type { PageProps } from '../registry';

const NotFound = lazy(() => import('../NotFound').then((m) => ({ default: m.NotFound })));
const Assessment = lazy(() => import('./Assessment'));

/** Pages under /services/<name>. Each one is its own chunk. Any other address shows the 404 page. */
export default function Services({ param }: PageProps) {
  return <Suspense fallback={<PageSkeleton />}>{param === 'assessment' ? <Assessment /> : <NotFound />}</Suspense>;
}

import { Suspense } from 'react';
import PageLoader from '@/components/ui/PageLoader';
import { DocsWorkspace } from '@/features/docs/components/workspace/DocsWorkspace';

export default function HomePage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <DocsWorkspace />
    </Suspense>
  );
}

import Link from 'next/link';
import { SiteHeader } from '@/components/brand/SiteHeader';
import { buttonVariants } from '@/components/ui/button';

/** The shared header, with the hub's action: enrol in a course. */
export function HubHeader() {
  return (
    <SiteHeader
      current="hub"
      actions={
        <Link href="/enroll" className={buttonVariants({ size: 'lg' })}>
          Enroll Now
        </Link>
      }
    />
  );
}

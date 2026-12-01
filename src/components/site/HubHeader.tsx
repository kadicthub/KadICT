import Link from 'next/link';
import { SiteHeader } from '@/components/brand/SiteHeader';
import { buttonVariants } from '@/components/ui/button';

const LMS_URL = 'https://lms.kadhub.ng';

/** The shared header, with the hub's actions: the LMS and enrolling in a course. */
export function HubHeader() {
  return (
    <SiteHeader
      current="hub"
      actions={
        <>
          <a
            href={LMS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ size: 'lg', variant: 'outline' })}
          >
            Learn Online
          </a>
          <Link href="/enroll" className={buttonVariants({ size: 'lg' })}>
            Enroll Now
          </Link>
        </>
      }
    />
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/site/Container';
import { EnrollForm } from '@/components/site/EnrollForm';
import { PageHero } from '@/components/site/PageHero';

export const metadata: Metadata = {
  title: 'Enroll Now',
  description:
    'Apply for training at KAD ICT Hub, Kaduna: regular courses or SIWES / IT placements of 3 or 6 months.',
  alternates: { canonical: '/enroll' },
};

export default function EnrollPage() {
  return (
    <>
      <PageHero
        eyebrow="Enroll Now"
        title="Apply for training"
        lead="Choose a regular course or a SIWES / IT placement and send us your enquiry. We will contact you about the next intake, fees and payment options."
        image="/images/lab-in-session.jpg"
      />
      <Container className="max-w-3xl space-y-6 py-16">
        <p className="text-muted-foreground">
          Not sure which course is right for you? See{' '}
          <Link
            href="/programs"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            our training programs
          </Link>{' '}
          first.
        </p>
        <section aria-label="Enrolment enquiry" className="rounded-xl border bg-card p-6 md:p-8">
          <EnrollForm />
        </section>
      </Container>
    </>
  );
}

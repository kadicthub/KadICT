import type { Metadata } from 'next';
import { Container } from '@/components/site/Container';
import { PageHero } from '@/components/site/PageHero';
import { TeacherTrainingForm } from '@/components/site/TeacherTrainingForm';
import { contact } from '@/lib/brand';
import { registrationOpen } from '@/content/teacher-training';

export const metadata: Metadata = {
  title: 'Teacher Digital Skills & AI Training',
  description:
    'Register for the Digital Skills and Artificial Intelligence Training for teachers, organised by KAD ICT Hub with the Isaiah Balat Foundation.',
  alternates: { canonical: '/teacher-training' },
};

export default function TeacherTrainingPage() {
  return (
    <>
      <PageHero
        eyebrow="Teachers"
        title="Digital Skills & AI Training"
        lead="A training for teachers in digital skills, artificial intelligence for teaching, digital lesson planning and content creation, organised with the Isaiah Balat Foundation."
        image="/images/lab-in-session.jpg"
      />
      <Container className="max-w-3xl space-y-10 py-16">
        <section aria-label="Teacher registration form" className="rounded-xl border bg-card p-6 md:p-8">
          {registrationOpen ? (
            <TeacherTrainingForm />
          ) : (
            <div className="space-y-3">
              <h2 className="font-heading text-2xl font-semibold">Registration is closed</h2>
              <p className="text-muted-foreground">
                Thank you for your interest. Registration for this training has closed. For questions, email{' '}
                <a href={`mailto:${contact.email}`} className="underline underline-offset-4">
                  {contact.email}
                </a>
                .
              </p>
            </div>
          )}
        </section>
      </Container>
    </>
  );
}

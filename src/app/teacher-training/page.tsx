import type { Metadata } from 'next';
import { Container } from '@/components/site/Container';
import { PageHero } from '@/components/site/PageHero';
import { TeacherTrainingForm } from '@/components/site/TeacherTrainingForm';
import { placesPerGender, totalPlaces } from '@/content/teacher-training';

export const metadata: Metadata = {
  title: 'Teacher Digital Skills & AI Training',
  description: `Register for the Digital Skills and Artificial Intelligence Training for teachers, organised by KAD ICT Hub with the Isaiah Balat Foundation. ${totalPlaces} places: ${placesPerGender} female and ${placesPerGender} male.`,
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
        <section
          aria-labelledby="places-heading"
          className="space-y-2 rounded-xl border bg-card p-6 text-sm md:p-8"
        >
          <h2 id="places-heading" className="font-heading text-lg font-semibold">
            {totalPlaces} places available
          </h2>
          <p className="text-muted-foreground">
            The training has {placesPerGender} places for female teachers and {placesPerGender} places for male
            teachers. Please complete the form below to register. The KAD ICT Hub team will confirm your place.
          </p>
        </section>
        <section aria-label="Teacher registration form" className="rounded-xl border bg-card p-6 md:p-8">
          <TeacherTrainingForm />
        </section>
      </Container>
    </>
  );
}

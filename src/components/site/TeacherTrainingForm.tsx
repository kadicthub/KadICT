'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  availabilityOptions,
  deviceOptions,
  digitalSkillLevels,
  experienceLevels,
  genderOptions,
  schoolTypes,
  trainingAreas,
} from '@/content/teacher-training';

const field =
  'w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';

const choiceLabel =
  'flex cursor-pointer items-center gap-3 rounded-lg border bg-background px-3 py-2.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50';

type Status = { state: 'idle' } | { state: 'sending' } | { state: 'sent' } | { state: 'error'; message: string };

type ChoiceOption = { value: string; label: string };

function RadioGroup({
  legend,
  name,
  options,
}: {
  legend: string;
  name: string;
  options: readonly ChoiceOption[];
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option.value} className={choiceLabel}>
            <input type="radio" name={name} value={option.value} required className="accent-primary" />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function asOptions(values: readonly string[]): ChoiceOption[] {
  return values.map((value) => ({ value, label: value }));
}

/** Teacher Digital Skills and AI Training registration, sent to the KAD ICT Hub team. */
export function TeacherTrainingForm() {
  const [status, setStatus] = useState<Status>({ state: 'idle' });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      ...Object.fromEntries(data),
      areas: data.getAll('areas'),
      consent: data.get('consent') === 'on',
    };
    setStatus({ state: 'sending' });
    try {
      const response = await fetch('/api/teacher-training', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setStatus({
          state: 'error',
          message: result.error ?? 'We could not send your registration. Please try again.',
        });
        return;
      }
      form.reset();
      setStatus({ state: 'sent' });
    } catch {
      setStatus({
        state: 'error',
        message: 'We could not reach the server. Check your connection and try again.',
      });
    }
  }

  if (status.state === 'sent') {
    return (
      <div role="status" className="flex flex-col items-start gap-4 py-4">
        <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
        <h2 className="font-heading text-2xl font-semibold">Thank you, your registration is in</h2>
        <p className="text-muted-foreground">
          The KAD ICT Hub team will confirm your place and contact you on WhatsApp before the training starts.
        </p>
        <Button variant="outline" onClick={() => setStatus({ state: 'idle' })}>
          Register another teacher
        </Button>
      </div>
    );
  }

  const sending = status.state === 'sending';

  return (
    <form className="space-y-8" onSubmit={onSubmit}>
      <section aria-labelledby="personal-heading" className="space-y-5">
        <h2 id="personal-heading" className="font-heading text-lg font-semibold">
          Personal information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            <span>First name</span>
            <input name="firstName" required autoComplete="given-name" className={field} />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            <span>Surname</span>
            <input name="surname" required autoComplete="family-name" className={field} />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            <span>Phone number (WhatsApp enabled)</span>
            <input name="phone" type="tel" required autoComplete="tel" className={field} />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            <span>Email address</span>
            <input name="email" type="email" required autoComplete="email" className={field} />
          </label>
        </div>
        <RadioGroup legend="Gender" name="gender" options={genderOptions} />
      </section>

      <section aria-labelledby="school-heading" className="space-y-5">
        <h2 id="school-heading" className="font-heading text-lg font-semibold">
          School information
        </h2>
        <label className="block space-y-1.5 text-sm font-medium">
          <span>Name of school</span>
          <input name="schoolName" required autoComplete="organization" className={field} />
        </label>
        <RadioGroup legend="Type of school" name="schoolType" options={asOptions(schoolTypes)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            <span>Local Government Area (LGA)</span>
            <input name="lga" required className={field} />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            <span>School address or location</span>
            <input name="schoolAddress" required autoComplete="street-address" className={field} />
          </label>
        </div>
      </section>

      <section aria-labelledby="professional-heading" className="space-y-5">
        <h2 id="professional-heading" className="font-heading text-lg font-semibold">
          Professional information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            <span>Teaching position or designation</span>
            <input name="teachingPosition" required className={field} />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            <span>Subject(s) taught</span>
            <input name="subjects" required className={field} />
          </label>
        </div>
        <RadioGroup
          legend="Years of teaching experience"
          name="experience"
          options={asOptions(experienceLevels)}
        />
      </section>

      <section aria-labelledby="needs-heading" className="space-y-5">
        <h2 id="needs-heading" className="font-heading text-lg font-semibold">
          Training needs
        </h2>
        <RadioGroup
          legend="How would you rate your current digital skills?"
          name="skillLevel"
          options={asOptions(digitalSkillLevels)}
        />
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Which areas are you interested in?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {trainingAreas.map((area) => (
              <label key={area} className={choiceLabel}>
                <input type="checkbox" name="areas" value={area} className="accent-primary" />
                <span>{area}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <RadioGroup
          legend="Do you have access to a laptop or smartphone for practical sessions?"
          name="device"
          options={asOptions(deviceOptions)}
        />
      </section>

      <section aria-labelledby="availability-heading" className="space-y-5">
        <h2 id="availability-heading" className="font-heading text-lg font-semibold">
          Availability and consent
        </h2>
        <RadioGroup
          legend="Are you available to participate fully in the training?"
          name="available"
          options={asOptions(availabilityOptions)}
        />
        <label className={choiceLabel}>
          <input type="checkbox" name="consent" required className="accent-primary" />
          <span>
            I confirm that the information provided is accurate and consent to its use for training registration
            and coordination.
          </span>
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          <span>
            Message <span className="font-normal text-muted-foreground">(optional)</span>
          </span>
          <textarea name="message" rows={4} className={field} />
        </label>
      </section>

      <div aria-hidden="true" className="hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={sending}>
          {sending ? 'Sending…' : 'Submit registration'}
        </Button>
        <p
          role={status.state === 'error' ? 'alert' : undefined}
          className={
            status.state === 'error' ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'
          }
        >
          {status.state === 'error'
            ? status.message
            : 'Places are limited. The KAD ICT Hub team will confirm your place.'}
        </p>
      </div>
    </form>
  );
}

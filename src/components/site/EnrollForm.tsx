'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  programmeTypes,
  regularCourses,
  siwesDurations,
  type ProgrammeType,
} from '@/content/enroll';

const field =
  'w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';

type Status = { state: 'idle' } | { state: 'sending' } | { state: 'sent' } | { state: 'error'; message: string };

/** The enrolment enquiry: Regular (pick a course) or SIWES / IT (pick a duration). */
export function EnrollForm() {
  const [programme, setProgramme] = useState<ProgrammeType>('regular');
  const [status, setStatus] = useState<Status>({ state: 'idle' });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus({ state: 'sending' });
    try {
      const response = await fetch('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setStatus({
          state: 'error',
          message: result.error ?? 'We could not send your enquiry. Please try again.',
        });
        return;
      }
      form.reset();
      setProgramme('regular');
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
        <h2 className="font-heading text-2xl font-semibold">Thank you, your enquiry is in</h2>
        <p className="text-muted-foreground">
          The KAD ICT Hub team will contact you about the next intake, fees and payment options.
        </p>
        <Button variant="outline" onClick={() => setStatus({ state: 'idle' })}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  const sending = status.state === 'sending';

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium">
          <span>Full name</span>
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className="space-y-1.5 text-sm font-medium">
          <span>Email</span>
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
      </div>
      <label className="block space-y-1.5 text-sm font-medium">
        <span>Phone number</span>
        <input name="phone" type="tel" required autoComplete="tel" className={field} />
      </label>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Programme</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {programmeTypes.map((type) => (
            // eslint-disable-next-line jsx-a11y/label-has-associated-control -- the label text is rendered from data, which the rule cannot see
            <label
              key={type.value}
              className="flex cursor-pointer items-start gap-3 rounded-lg border bg-background p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50"
            >
              <input
                type="radio"
                name="programme"
                value={type.value}
                checked={programme === type.value}
                onChange={() => setProgramme(type.value)}
                className="mt-0.5 accent-primary"
              />
              <span>
                <span className="block font-medium">{type.label}</span>
                <span className="text-muted-foreground">{type.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {programme === 'regular' ? (
        <label className="block space-y-1.5 text-sm font-medium">
          <span>Course</span>
          <select name="course" required defaultValue="" className={field}>
            <option value="" disabled>
              Select a course
            </option>
            {regularCourses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            <span>SIWES / IT duration</span>
            <select name="duration" required defaultValue="" className={field}>
              <option value="" disabled>
                Select a duration
              </option>
              {siwesDurations.map((duration) => (
                <option key={duration} value={duration}>
                  {duration}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            <span>
              Institution <span className="font-normal text-muted-foreground">(optional)</span>
            </span>
            <input name="institution" autoComplete="organization" className={field} />
          </label>
        </div>
      )}

      <label className="block space-y-1.5 text-sm font-medium">
        <span>
          Message <span className="font-normal text-muted-foreground">(optional)</span>
        </span>
        <textarea name="message" rows={4} className={field} />
      </label>

      <div aria-hidden="true" className="hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={sending}>
          {sending ? 'Sending…' : 'Send enquiry'}
        </Button>
        <p
          role={status.state === 'error' ? 'alert' : undefined}
          className={
            status.state === 'error' ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'
          }
        >
          {status.state === 'error'
            ? status.message
            : 'We will get back to you about the next intake and fees.'}
        </p>
      </div>
    </form>
  );
}

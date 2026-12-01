import { contact } from '@/lib/brand';
import {
  regularCourses,
  siwesDurations,
  type EnrollPayload,
} from '@/content/enroll';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const text = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

function parse(body: unknown): EnrollPayload | string {
  if (!body || typeof body !== 'object') return 'Invalid request.';
  const data = body as Record<string, unknown>;

  const name = text(data.name, 120);
  const email = text(data.email, 200);
  const phone = text(data.phone, 40);
  if (!name) return 'Please enter your full name.';
  if (!EMAIL.test(email)) return 'Please enter a valid email address.';
  if (phone.replace(/\D/g, '').length < 7) return 'Please enter a valid phone number.';

  const message = text(data.message, 2000) || undefined;

  if (data.programme === 'regular') {
    const course = regularCourses.find((c) => c === data.course);
    if (!course) return 'Please choose a course.';
    return { name, email, phone, programme: 'regular', course, message };
  }

  if (data.programme === 'siwes') {
    const duration = siwesDurations.find((d) => d === data.duration);
    if (!duration) return 'Please choose a SIWES / IT duration.';
    const institution = text(data.institution, 200) || undefined;
    return { name, email, phone, programme: 'siwes', duration, institution, message };
  }

  return 'Please choose Regular or SIWES / IT.';
}

function render(payload: EnrollPayload) {
  const rows: [string, string][] = [
    ['Name', payload.name],
    ['Email', payload.email],
    ['Phone', payload.phone],
    ['Programme', payload.programme === 'regular' ? 'Regular' : 'SIWES / IT'],
  ];
  if (payload.course) rows.push(['Course', payload.course]);
  if (payload.duration) rows.push(['SIWES / IT duration', payload.duration]);
  if (payload.institution) rows.push(['Institution', payload.institution]);
  if (payload.message) rows.push(['Message', payload.message]);

  const html = `<h2>New enrolment enquiry</h2><table cellpadding="6" style="border-collapse:collapse">${rows
    .map(
      ([label, value]) =>
        `<tr><td style="font-weight:600;vertical-align:top">${escapeHtml(label)}</td><td style="white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
    )
    .join('')}</table>`;
  const plain = rows.map(([label, value]) => `${label}: ${value}`).join('\n');
  return { html, plain };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // Hidden field real visitors never fill in; quietly accept and drop bot posts.
  if (body && typeof body === 'object' && text((body as Record<string, unknown>).website, 200)) {
    return Response.json({ ok: true });
  }

  const payload = parse(body);
  if (typeof payload === 'string') {
    return Response.json({ error: payload }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // eslint-disable-next-line no-console -- server-side log so a missing key is visible in deployment logs
    console.error('Enrolment enquiry not sent: RESEND_API_KEY is not set.');
    return Response.json(
      {
        error: `Enquiries are not available right now. Please email ${contact.email} or call ${contact.phone}.`,
      },
      { status: 503 },
    );
  }

  const { html, plain } = render(payload);
  const subject =
    payload.programme === 'regular'
      ? `Enrolment enquiry: ${payload.course} (${payload.name})`
      : `SIWES / IT enquiry: ${payload.duration} (${payload.name})`;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL || 'KAD ICT Hub <onboarding@resend.dev>',
      to: [process.env.ENROLL_TO_EMAIL || contact.email],
      reply_to: payload.email,
      subject,
      html,
      text: plain,
    }),
  });

  if (!response.ok) {
    // eslint-disable-next-line no-console -- server-side log so Resend failures are visible in deployment logs
    console.error('Resend rejected the enrolment enquiry:', response.status, await response.text());
    return Response.json(
      { error: 'We could not send your enquiry. Please try again in a moment.' },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}

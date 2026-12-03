import { contact } from '@/lib/brand';
import { releaseSeat, reserveSeat } from '@/lib/teacher-seats';
import {
  availabilityOptions,
  deviceOptions,
  digitalSkillLevels,
  experienceLevels,
  genderOptions,
  schoolTypes,
  trainingAreas,
  type TeacherRegistrationPayload,
} from '@/content/teacher-training';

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

const pick = <T extends string>(options: readonly T[], value: unknown) =>
  options.find((option) => option === value);

function parse(body: unknown): TeacherRegistrationPayload | string {
  if (!body || typeof body !== 'object') return 'Invalid request.';
  const data = body as Record<string, unknown>;

  const firstName = text(data.firstName, 80);
  const surname = text(data.surname, 80);
  const phone = text(data.phone, 40);
  const email = text(data.email, 200);
  if (!firstName) return 'Please enter your first name.';
  if (!surname) return 'Please enter your surname.';
  if (phone.replace(/\D/g, '').length < 7) return 'Please enter a valid WhatsApp phone number.';
  if (!EMAIL.test(email)) return 'Please enter a valid email address.';

  const gender = pick(
    genderOptions.map((option) => option.value),
    data.gender,
  );
  if (!gender) return 'Please choose female or male.';

  const schoolName = text(data.schoolName, 200);
  if (!schoolName) return 'Please enter the name of your school.';
  const schoolType = pick(schoolTypes, data.schoolType);
  if (!schoolType) return 'Please choose public or private school.';
  const lga = text(data.lga, 100);
  if (!lga) return 'Please enter your Local Government Area.';
  const schoolAddress = text(data.schoolAddress, 300);
  if (!schoolAddress) return 'Please enter your school address or location.';

  const teachingPosition = text(data.teachingPosition, 120);
  if (!teachingPosition) return 'Please enter your teaching position.';
  const subjects = text(data.subjects, 200);
  if (!subjects) return 'Please enter the subject(s) you teach.';
  const experience = pick(experienceLevels, data.experience);
  if (!experience) return 'Please choose your years of teaching experience.';

  const skillLevel = pick(digitalSkillLevels, data.skillLevel);
  if (!skillLevel) return 'Please rate your current digital skills.';
  const selectedAreas: unknown[] = Array.isArray(data.areas) ? data.areas : [];
  const areas = trainingAreas.filter((area) => selectedAreas.includes(area));
  if (areas.length === 0) return 'Please choose at least one area you are interested in.';
  const device = pick(deviceOptions, data.device);
  if (!device) return 'Please choose the device you have access to.';

  const available = pick(availabilityOptions, data.available);
  if (!available) return 'Please confirm your availability.';
  if (data.consent !== true) return 'Please confirm that the information is accurate.';

  const message = text(data.message, 2000) || undefined;

  return {
    firstName,
    surname,
    phone,
    email,
    gender,
    schoolName,
    schoolType,
    lga,
    schoolAddress,
    teachingPosition,
    subjects,
    experience,
    skillLevel,
    areas,
    device,
    available,
    message,
  };
}

const genderLabel = (value: TeacherRegistrationPayload['gender']) =>
  genderOptions.find((option) => option.value === value)?.label ?? value;

function render(payload: TeacherRegistrationPayload) {
  const rows: [string, string][] = [
    ['First name', payload.firstName],
    ['Surname', payload.surname],
    ['Gender', genderLabel(payload.gender)],
    ['Phone (WhatsApp)', payload.phone],
    ['Email', payload.email],
    ['School', payload.schoolName],
    ['School type', payload.schoolType],
    ['LGA', payload.lga],
    ['School address', payload.schoolAddress],
    ['Teaching position', payload.teachingPosition],
    ['Subject(s) taught', payload.subjects],
    ['Teaching experience', payload.experience],
    ['Digital skills', payload.skillLevel],
    ['Areas of interest', payload.areas.join(', ')],
    ['Device access', payload.device],
    ['Available for full training', payload.available],
  ];
  if (payload.message) rows.push(['Message', payload.message]);

  const html = `<h2>New teacher training registration</h2><table cellpadding="6" style="border-collapse:collapse">${rows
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

  // Reserve before sending so the last seat cannot be sold twice. Released again below if sending fails.
  const seatReserved = await reserveSeat(payload.gender);
  if (!seatReserved) {
    return Response.json(
      {
        error: `Registrations for ${genderLabel(payload.gender).toLowerCase()} teachers are now closed. Thank you for your interest.`,
      },
      { status: 409 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    await releaseSeat(payload.gender);
    // eslint-disable-next-line no-console -- server-side log so a missing key is visible in deployment logs
    console.error('Teacher registration not sent: RESEND_API_KEY is not set.');
    return Response.json(
      {
        error: `Registration is not available right now. Please email ${contact.email} or call ${contact.phone}.`,
      },
      { status: 503 },
    );
  }

  const { html, plain } = render(payload);

  let response: Response;
  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || 'KAD ICT Hub <onboarding@resend.dev>',
        to: [process.env.ENROLL_TO_EMAIL || contact.email],
        reply_to: payload.email,
        subject: `Teacher training registration: ${payload.firstName} ${payload.surname} (${genderLabel(payload.gender)})`,
        html,
        text: plain,
      }),
    });
  } catch (error) {
    await releaseSeat(payload.gender);
    throw error;
  }

  if (!response.ok) {
    await releaseSeat(payload.gender);
    // eslint-disable-next-line no-console -- server-side log so Resend failures are visible in deployment logs
    console.error('Resend rejected the teacher registration:', response.status, await response.text());
    return Response.json(
      { error: 'We could not send your registration. Please try again in a moment.' },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}

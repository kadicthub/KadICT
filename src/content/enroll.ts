/** Shared by the enrolment form and its API route so both agree on the options. */
export const regularCourses = [
  'Artificial Intelligence',
  'Cyber Security',
  'Data Analysis',
  'Digital Literacy',
  'Digital Marketing',
  'Graphic Design',
  'Mobile App Development',
  'Networking',
  'Software Engineering',
  'Web Development',
  'UI/UX',
] as const;

export const siwesDurations = ['3 months', '6 months'] as const;

export const programmeTypes = [
  { value: 'regular', label: 'Regular', hint: 'Choose a training course' },
  { value: 'siwes', label: 'SIWES / IT', hint: 'Student industrial training' },
] as const;

export type ProgrammeType = (typeof programmeTypes)[number]['value'];

export type EnrollPayload = {
  name: string;
  email: string;
  phone: string;
  programme: ProgrammeType;
  course?: (typeof regularCourses)[number];
  duration?: (typeof siwesDurations)[number];
  institution?: string;
  message?: string;
};

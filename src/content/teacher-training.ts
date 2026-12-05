export const totalPlaces = 20;
export const placesPerGender = 10;
export const registrationOpen = false;

export const genderOptions = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
] as const;

export const schoolTypes = ['Public', 'Private'] as const;

export const experienceLevels = [
  'Less than 1 year',
  '1–5 years',
  '6–10 years',
  'Above 10 years',
] as const;

export const digitalSkillLevels = ['Beginner', 'Basic', 'Intermediate', 'Advanced'] as const;

export const trainingAreas = [
  'Digital Skills',
  'Artificial Intelligence for Teaching',
  'Digital Lesson Planning and Assessment',
  'Digital Content Creation',
  'Digital Entrepreneurship',
] as const;

export const deviceOptions = ['Laptop', 'Smartphone', 'Both', 'Neither'] as const;

export const availabilityOptions = ['Yes', 'No'] as const;

export type Gender = (typeof genderOptions)[number]['value'];
export type SchoolType = (typeof schoolTypes)[number];
export type ExperienceLevel = (typeof experienceLevels)[number];
export type DigitalSkillLevel = (typeof digitalSkillLevels)[number];
export type TrainingArea = (typeof trainingAreas)[number];
export type DeviceOption = (typeof deviceOptions)[number];
export type AvailabilityOption = (typeof availabilityOptions)[number];

export type TeacherRegistrationPayload = {
  firstName: string;
  surname: string;
  phone: string;
  email: string;
  gender: Gender;
  schoolName: string;
  schoolType: SchoolType;
  lga: string;
  schoolAddress: string;
  teachingPosition: string;
  subjects: string;
  experience: ExperienceLevel;
  skillLevel: DigitalSkillLevel;
  areas: TrainingArea[];
  device: DeviceOption;
  available: AvailabilityOption;
  message?: string;
};

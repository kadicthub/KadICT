import { pool } from '@/lib/db';

export type RegistrationRow = {
  id: number | string;
  first_name: string;
  surname: string;
  gender: string;
  phone: string;
  email: string;
  school_name: string;
  school_type: string;
  lga: string;
  school_address: string;
  teaching_position: string;
  subjects: string;
  experience: string;
  skill_level: string;
  areas: string;
  device: string;
  available: string;
  message: string | null;
  created_at: Date;
};

export async function listRegistrations() {
  const { rows } = await pool.query<RegistrationRow>(
    `SELECT id, first_name, surname, gender, phone, email, school_name, school_type, lga,
            school_address, teaching_position, subjects, experience, skill_level, areas,
            device, available, message, created_at
       FROM teacher_training_registrations
      ORDER BY created_at DESC`,
  );
  return rows;
}

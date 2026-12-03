import { pool } from '@/lib/db';
import type { TeacherRegistrationPayload } from '@/content/teacher-training';

type Gender = TeacherRegistrationPayload['gender'];

// Single conditional UPDATE: the check and the increment happen atomically, so two
// simultaneous submissions cannot both take the last seat.
export async function reserveSeat(gender: Gender): Promise<boolean> {
  const result = await pool.query(
    'UPDATE teacher_training_seats SET taken = taken + 1 WHERE gender = $1 AND taken < capacity',
    [gender],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function releaseSeat(gender: Gender): Promise<void> {
  await pool.query(
    'UPDATE teacher_training_seats SET taken = taken - 1 WHERE gender = $1 AND taken > 0',
    [gender],
  );
}

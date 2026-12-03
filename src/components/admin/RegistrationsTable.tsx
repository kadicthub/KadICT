import { genderOptions } from '@/content/teacher-training';
import type { RegistrationRow } from '@/lib/registrations';

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

const genderLabel = (value: string) =>
  genderOptions.find((option) => option.value === value)?.label ?? value;

const columns: { header: string; cell: (row: RegistrationRow) => string }[] = [
  { header: 'Registered', cell: (row) => dateFormat.format(new Date(row.created_at)) },
  { header: 'First name', cell: (row) => row.first_name },
  { header: 'Surname', cell: (row) => row.surname },
  { header: 'Gender', cell: (row) => genderLabel(row.gender) },
  { header: 'Phone (WhatsApp)', cell: (row) => row.phone },
  { header: 'Email', cell: (row) => row.email },
  { header: 'School', cell: (row) => row.school_name },
  { header: 'School type', cell: (row) => row.school_type },
  { header: 'LGA', cell: (row) => row.lga },
  { header: 'School address', cell: (row) => row.school_address },
  { header: 'Teaching position', cell: (row) => row.teaching_position },
  { header: 'Subject(s)', cell: (row) => row.subjects },
  { header: 'Experience', cell: (row) => row.experience },
  { header: 'Digital skills', cell: (row) => row.skill_level },
  { header: 'Areas of interest', cell: (row) => row.areas },
  { header: 'Device access', cell: (row) => row.device },
  { header: 'Available', cell: (row) => row.available },
  { header: 'Message', cell: (row) => row.message ?? '' },
];

export function RegistrationsTable({ registrations }: { registrations: RegistrationRow[] }) {
  return (
    <section className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        {registrations.length} {registrations.length === 1 ? 'registration' : 'registrations'}
      </p>
      {registrations.length === 0 ? (
        <p className="rounded-lg border border-border bg-card p-6 text-foreground">
          No registrations yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead className="bg-muted text-foreground">
              <tr>
                {columns.map((column) => (
                  <th key={column.header} scope="col" className="px-3 py-2 font-semibold">
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {registrations.map((row) => (
                <tr key={String(row.id)} className="border-t border-border align-top text-foreground">
                  {columns.map((column) => (
                    <td key={column.header} className="whitespace-pre-wrap px-3 py-2">
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

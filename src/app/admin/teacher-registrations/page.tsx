import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { RegistrationsTable } from '@/components/admin/RegistrationsTable';
import { ADMIN_COOKIE, isAdminToken } from '@/lib/admin-auth';
import { listRegistrations } from '@/lib/registrations';

export const metadata: Metadata = {
  title: 'Teacher training registrations',
  robots: { index: false, follow: false },
};

export default async function TeacherRegistrationsPage() {
  const jar = await cookies();
  const authorized = isAdminToken(jar.get(ADMIN_COOKIE)?.value);

  if (!authorized) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background p-4">
        <AdminLoginForm />
      </main>
    );
  }

  const registrations = await listRegistrations();

  return (
    <main className="min-h-dvh bg-background p-4 md:p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground text-balance">
          Teacher training registrations
        </h1>
      </header>
      <RegistrationsTable registrations={registrations} />
    </main>
  );
}

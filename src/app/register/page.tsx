import { permanentRedirect } from 'next/navigation';

/** Registration moved to the on-site enrolment form. */
export default function RegisterPage() {
  permanentRedirect('/enroll');
}

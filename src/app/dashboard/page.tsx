import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';

export default async function DashboardRedirect() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  if (user.role === 'ADMIN') redirect('/admin');
  if (user.role === 'TEACHER') redirect('/teacher');
  redirect('/student');
}

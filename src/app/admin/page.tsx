import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import Navbar from '@/components/Navbar';
import AdminPanel from '@/components/AdminPanel';

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/dashboard');

  return (
    <div className="min-h-screen bg-paper">
      <Navbar name={user.name} role="ADMIN" />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="font-display text-4xl text-ink">Administration</h1>
        <p className="text-ink/60 mt-1">Manage accounts and classes across the institution.</p>
        <AdminPanel />
      </main>
    </div>
  );
}

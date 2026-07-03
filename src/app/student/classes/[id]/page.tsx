import { redirect, notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import ClassWorkspace from '@/components/ClassWorkspace';

export default async function StudentClassPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'STUDENT') redirect('/dashboard');

  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_classId: { studentId: user.id, classId: params.id } },
    include: { class: { include: { teacher: { select: { name: true } } } } },
  });
  if (!enrollment) notFound();

  const cls = enrollment.class;

  return (
    <div className="min-h-screen bg-paper">
      <Navbar name={user.name} role="STUDENT" />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="text-xs font-mono uppercase tracking-wide text-ink/40">{cls.code}</div>
        <h1 className="font-display text-4xl text-ink mt-1">{cls.name}</h1>
        <p className="text-ink/60 mt-2">Taught by {cls.teacher.name}</p>
        {cls.description && <p className="text-ink/60 mt-2 max-w-xl">{cls.description}</p>}

        <ClassWorkspace classId={cls.id} canManage={false} />
      </main>
    </div>
  );
}

import { redirect, notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import ClassWorkspace from '@/components/ClassWorkspace';

export default async function TeacherClassPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'TEACHER') redirect('/dashboard');

  const cls = await prisma.class.findUnique({
    where: { id: params.id },
    include: {
      enrollments: {
        include: { student: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  if (!cls || cls.teacherId !== user.id) notFound();

  const roster = cls.enrollments.map((e) => ({
    id: e.student.id,
    name: e.student.name,
    email: e.student.email,
    joinedAt: e.createdAt.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-paper">
      <Navbar name={user.name} role="TEACHER" />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wide text-ink/40">{cls.code}</div>
            <h1 className="font-display text-4xl text-ink mt-1">{cls.name}</h1>
            {cls.description && <p className="text-ink/60 mt-2 max-w-xl">{cls.description}</p>}
          </div>
          <div className="rounded-card border border-line bg-white px-4 py-3 text-sm">
            <div className="text-ink/40 text-xs font-mono uppercase mb-1">Class code</div>
            <div className="font-mono font-medium text-indigo">{cls.code}</div>
          </div>
        </div>

        <ClassWorkspace classId={cls.id} canManage={true} roster={roster} />
      </main>
    </div>
  );
}

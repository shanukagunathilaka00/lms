import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import ClassCard from '@/components/ClassCard';
import EmptyState from '@/components/EmptyState';

export default async function TeacherPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'TEACHER') redirect('/dashboard');

  const classes = await prisma.class.findMany({
    where: { teacherId: user.id },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { enrollments: true, documents: true } } },
  });

  return (
    <div className="min-h-screen bg-paper">
      <Navbar name={user.name} role="TEACHER" />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="font-display text-4xl text-ink">Your classes</h1>
        <p className="text-ink/60 mt-1">Share materials, post announcements, and manage your rosters.</p>

        {classes.length === 0 ? (
          <div className="mt-8">
            <EmptyState title="No classes assigned yet" hint="Ask an administrator to create a class and assign you as teacher." />
          </div>
        ) : (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {classes.map((c) => (
              <ClassCard
                key={c.id}
                href={`/teacher/classes/${c.id}`}
                name={c.name}
                code={c.code}
                subject={c.subject}
                meta={`${c._count.enrollments} students · ${c._count.documents} files`}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import ClassCard from '@/components/ClassCard';
import EmptyState from '@/components/EmptyState';
import JoinClassForm from '@/components/JoinClassForm';

export default async function StudentPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'STUDENT') redirect('/dashboard');

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      class: {
        include: { teacher: { select: { name: true } }, _count: { select: { documents: true } } },
      },
    },
  });

  return (
    <div className="min-h-screen bg-paper">
      <Navbar name={user.name} role="STUDENT" />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <h1 className="font-display text-4xl text-ink">Your classes</h1>
            <p className="text-ink/60 mt-1">Materials, announcements, and links from your instructors.</p>
          </div>
          <JoinClassForm />
        </div>

        {enrollments.length === 0 ? (
          <div className="mt-8">
            <EmptyState title="You're not enrolled in any classes yet" hint="Use a class code from your instructor to join." />
          </div>
        ) : (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {enrollments.map((e) => (
              <ClassCard
                key={e.class.id}
                href={`/student/classes/${e.class.id}`}
                name={e.class.name}
                code={e.class.code}
                subject={e.class.subject}
                meta={`${e.class.teacher.name} · ${e.class._count.documents} files`}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

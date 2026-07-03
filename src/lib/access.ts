import { prisma } from '@/lib/prisma';

export async function canAccessClass(userId: string, role: string, classId: string): Promise<boolean> {
  if (role === 'ADMIN') return true;

  if (role === 'TEACHER') {
    const cls = await prisma.class.findUnique({ where: { id: classId } });
    return cls?.teacherId === userId;
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_classId: { studentId: userId, classId } },
  });
  return !!enrollment;
}

export async function isClassTeacher(userId: string, classId: string): Promise<boolean> {
  const cls = await prisma.class.findUnique({ where: { id: classId } });
  return cls?.teacherId === userId;
}

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@campus.edu' },
    update: {},
    create: {
      name: 'Alex Admin',
      email: 'admin@campus.edu',
      passwordHash: password,
      role: 'ADMIN',
    },
  });

  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@campus.edu' },
    update: {},
    create: {
      name: 'Dr. Priya Fernando',
      email: 'teacher@campus.edu',
      passwordHash: password,
      role: 'TEACHER',
    },
  });

  const student = await prisma.user.upsert({
    where: { email: 'student@campus.edu' },
    update: {},
    create: {
      name: 'Sam Student',
      email: 'student@campus.edu',
      passwordHash: password,
      role: 'STUDENT',
    },
  });

  const cls = await prisma.class.upsert({
    where: { code: 'BIO101-A' },
    update: {},
    create: {
      name: 'Introduction to Biology',
      code: 'BIO101-A',
      subject: 'Biology',
      description: 'A foundational course covering cell biology, genetics, and ecology.',
      teacherId: teacher.id,
    },
  });

  await prisma.enrollment.upsert({
    where: { studentId_classId: { studentId: student.id, classId: cls.id } },
    update: {},
    create: { studentId: student.id, classId: cls.id },
  });

  await prisma.announcement.create({
    data: {
      title: 'Welcome to Biology 101',
      body: 'Please review the syllabus and introduce yourself in the first discussion post.',
      classId: cls.id,
      authorId: teacher.id,
    },
  });

  await prisma.link.create({
    data: {
      title: 'Course Syllabus (Google Doc)',
      url: 'https://docs.google.com/',
      note: 'Full grading breakdown and schedule',
      classId: cls.id,
      authorId: teacher.id,
    },
  });

  console.log('Seed complete. Login with:');
  console.log('  admin@campus.edu / password123');
  console.log('  teacher@campus.edu / password123');
  console.log('  student@campus.edu / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

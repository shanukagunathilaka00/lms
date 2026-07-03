import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/session';

export async function GET() {
  try {
    await requireRole('ADMIN');
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const classes = await prisma.class.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      teacher: { select: { id: true, name: true, email: true } },
      _count: { select: { enrollments: true } },
    },
  });
  return NextResponse.json(classes);
}

export async function POST(req: Request) {
  try {
    await requireRole('ADMIN');
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { name, code, subject, description, teacherId } = await req.json();
  if (!name || !code || !teacherId) {
    return NextResponse.json({ error: 'Name, code, and teacher are required.' }, { status: 400 });
  }

  const teacher = await prisma.user.findUnique({ where: { id: teacherId } });
  if (!teacher || teacher.role !== 'TEACHER') {
    return NextResponse.json({ error: 'Selected user is not a teacher.' }, { status: 400 });
  }

  const existingCode = await prisma.class.findUnique({ where: { code } });
  if (existingCode) {
    return NextResponse.json({ error: 'That class code is already in use.' }, { status: 409 });
  }

  const cls = await prisma.class.create({
    data: { name, code, subject, description, teacherId },
    include: { teacher: { select: { id: true, name: true, email: true } } },
  });

  return NextResponse.json(cls, { status: 201 });
}

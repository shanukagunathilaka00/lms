import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/session';

export async function POST(req: Request) {
  let user;
  try {
    user = await requireRole('STUDENT');
  } catch {
    return NextResponse.json({ error: 'Only students can join classes with a code.' }, { status: 403 });
  }

  const { code } = await req.json();
  if (!code) return NextResponse.json({ error: 'Enter a class code.' }, { status: 400 });

  const cls = await prisma.class.findUnique({ where: { code: code.trim() } });
  if (!cls) return NextResponse.json({ error: 'No class found with that code.' }, { status: 404 });

  const existing = await prisma.enrollment.findUnique({
    where: { studentId_classId: { studentId: user.id, classId: cls.id } },
  });
  if (existing) return NextResponse.json({ error: 'You are already enrolled in this class.' }, { status: 409 });

  await prisma.enrollment.create({ data: { studentId: user.id, classId: cls.id } });
  return NextResponse.json({ ok: true, classId: cls.id });
}

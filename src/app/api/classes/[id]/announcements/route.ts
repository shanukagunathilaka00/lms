import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { canAccessClass, isClassTeacher } from '@/lib/access';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser().catch(() => null);
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const allowed = await canAccessClass(user.id, user.role, params.id);
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const announcements = await prisma.announcement.findMany({
    where: { classId: params.id },
    orderBy: { createdAt: 'desc' },
    include: { author: { select: { name: true } } },
  });
  return NextResponse.json(announcements);
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser().catch(() => null);
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const allowed = user.role === 'ADMIN' || (await isClassTeacher(user.id, params.id));
  if (!allowed) return NextResponse.json({ error: 'Only the class teacher can post announcements.' }, { status: 403 });

  const { title, body } = await req.json();
  if (!title || !body) {
    return NextResponse.json({ error: 'Title and body are required.' }, { status: 400 });
  }

  const announcement = await prisma.announcement.create({
    data: { title, body, classId: params.id, authorId: user.id },
    include: { author: { select: { name: true } } },
  });
  return NextResponse.json(announcement, { status: 201 });
}

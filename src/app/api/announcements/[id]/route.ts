import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { isClassTeacher } from '@/lib/access';

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser().catch(() => null);
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const announcement = await prisma.announcement.findUnique({ where: { id: params.id } });
  if (!announcement) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const allowed = user.role === 'ADMIN' || (await isClassTeacher(user.id, announcement.classId));
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await prisma.announcement.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

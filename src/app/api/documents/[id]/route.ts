import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { isClassTeacher } from '@/lib/access';
import { deleteStoredFile } from '@/lib/storage';

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser().catch(() => null);
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const doc = await prisma.document.findUnique({ where: { id: params.id } });
  if (!doc) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const allowed = user.role === 'ADMIN' || (await isClassTeacher(user.id, doc.classId));
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await prisma.document.delete({ where: { id: params.id } });
  await deleteStoredFile(doc.fileName);

  return NextResponse.json({ ok: true });
}

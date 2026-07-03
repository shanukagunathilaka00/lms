import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { canAccessClass, isClassTeacher } from '@/lib/access';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser().catch(() => null);
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const allowed = await canAccessClass(user.id, user.role, params.id);
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const links = await prisma.link.findMany({
    where: { classId: params.id },
    orderBy: { createdAt: 'desc' },
    include: { author: { select: { name: true } } },
  });
  return NextResponse.json(links);
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser().catch(() => null);
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const allowed = user.role === 'ADMIN' || (await isClassTeacher(user.id, params.id));
  if (!allowed) return NextResponse.json({ error: 'Only the class teacher can share links.' }, { status: 403 });

  const { title, url, note } = await req.json();
  if (!title || !url) {
    return NextResponse.json({ error: 'Title and URL are required.' }, { status: 400 });
  }
  try {
    new URL(url);
  } catch {
    return NextResponse.json({ error: 'Enter a valid URL, including https://' }, { status: 400 });
  }

  const link = await prisma.link.create({
    data: { title, url, note, classId: params.id, authorId: user.id },
    include: { author: { select: { name: true } } },
  });
  return NextResponse.json(link, { status: 201 });
}

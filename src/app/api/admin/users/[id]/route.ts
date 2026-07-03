import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/session';

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const admin = await (async () => {
    try {
      return await requireRole('ADMIN');
    } catch {
      return null;
    }
  })();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  if (params.id === admin.id) {
    return NextResponse.json({ error: 'You cannot delete your own account.' }, { status: 400 });
  }

  await prisma.user.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

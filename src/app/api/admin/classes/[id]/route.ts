import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/session';

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    await requireRole('ADMIN');
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await prisma.class.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

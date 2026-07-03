import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { canAccessClass } from '@/lib/access';
import { readStoredFile } from '@/lib/storage';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser().catch(() => null);
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const doc = await prisma.document.findUnique({ where: { id: params.id } });
  if (!doc) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const allowed = await canAccessClass(user.id, user.role, doc.classId);
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const buffer = await readStoredFile(doc.fileName);

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': doc.mimeType,
      'Content-Disposition': `attachment; filename="${encodeURIComponent(doc.originalName)}"`,
      'Content-Length': String(doc.sizeBytes),
    },
  });
}

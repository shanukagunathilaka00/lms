import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { canAccessClass, isClassTeacher } from '@/lib/access';
import { saveUploadedFile } from '@/lib/storage';

const MAX_SIZE_BYTES = 20 * 1024 * 1024; // 20MB

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser().catch(() => null);
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const allowed = await canAccessClass(user.id, user.role, params.id);
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const documents = await prisma.document.findMany({
    where: { classId: params.id },
    orderBy: { createdAt: 'desc' },
    include: { uploader: { select: { name: true } } },
  });
  return NextResponse.json(documents);
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await requireUser().catch(() => null);
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const allowed = user.role === 'ADMIN' || (await isClassTeacher(user.id, params.id));
  if (!allowed) return NextResponse.json({ error: 'Only the class teacher can upload materials.' }, { status: 403 });

  const formData = await req.formData();
  const file = formData.get('file');
  const title = (formData.get('title') as string) || '';

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: 'File exceeds the 20MB limit.' }, { status: 400 });
  }

  const saved = await saveUploadedFile(file);

  const document = await prisma.document.create({
    data: {
      title: title || saved.originalName,
      fileName: saved.fileName,
      originalName: saved.originalName,
      mimeType: saved.mimeType,
      sizeBytes: saved.sizeBytes,
      classId: params.id,
      uploaderId: user.id,
    },
    include: { uploader: { select: { name: true } } },
  });

  return NextResponse.json(document, { status: 201 });
}

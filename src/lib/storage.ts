import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';

const BUCKET = 'course-materials';

function getClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.'
    );
  }
  return createClient(url, key);
}

export async function saveUploadedFile(file: File): Promise<{
  fileName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}> {
  const supabase = getClient();

  const ext = file.name.includes('.') ? file.name.split('.').pop() : '';
  const fileName = `${randomUUID()}${ext ? `.${ext}` : ''}`;

  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage.from(BUCKET).upload(fileName, buffer, {
    contentType: file.type || 'application/octet-stream',
    upsert: false,
  });
  if (error) throw new Error(`Upload failed: ${error.message}`);

  return {
    fileName,
    originalName: file.name,
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: buffer.byteLength,
  };
}

export async function readStoredFile(fileName: string): Promise<Buffer> {
  const supabase = getClient();
  const { data, error } = await supabase.storage.from(BUCKET).download(fileName);
  if (error || !data) throw new Error(`Download failed: ${error?.message ?? 'file not found'}`);
  const arrayBuffer = await data.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function deleteStoredFile(fileName: string): Promise<void> {
  const supabase = getClient();
  await supabase.storage.from(BUCKET).remove([fileName]);
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

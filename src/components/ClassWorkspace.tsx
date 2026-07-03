'use client';

import { useEffect, useState, FormEvent } from 'react';
import EmptyState from '@/components/EmptyState';
import { formatDistanceToNow } from 'date-fns';

type Announcement = { id: string; title: string; body: string; createdAt: string; author: { name: string } };
type LinkItem = { id: string; title: string; url: string; note: string | null; createdAt: string; author: { name: string } };
type DocItem = {
  id: string;
  title: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  uploader: { name: string };
};

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export default function ClassWorkspace({
  classId,
  canManage,
  roster,
}: {
  classId: string;
  canManage: boolean;
  roster?: { id: string; name: string; email: string; joinedAt: string }[];
}) {
  const [tab, setTab] = useState<'stream' | 'materials' | 'links' | 'roster'>('stream');

  return (
    <div className="mt-8">
      <div className="flex gap-1 border-b border-line overflow-x-auto">
        {(['stream', 'materials', 'links', ...(roster ? (['roster'] as const) : [])] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize whitespace-nowrap ${
              tab === t ? 'text-indigo tab-underline' : 'text-ink/50 hover:text-ink/80'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'stream' && <StreamTab classId={classId} canManage={canManage} />}
        {tab === 'materials' && <MaterialsTab classId={classId} canManage={canManage} />}
        {tab === 'links' && <LinksTab classId={classId} canManage={canManage} />}
        {tab === 'roster' && roster && <RosterTab roster={roster} />}
      </div>
    </div>
  );
}

function StreamTab({ classId, canManage }: { classId: string; canManage: boolean }) {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [posting, setPosting] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/classes/${classId}/announcements`);
    setItems(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [classId]);

  async function handlePost(e: FormEvent) {
    e.preventDefault();
    setError('');
    setPosting(true);
    const res = await fetch(`/api/classes/${classId}/announcements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body }),
    });
    const data = await res.json();
    setPosting(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setTitle('');
    setBody('');
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this announcement?')) return;
    await fetch(`/api/announcements/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="max-w-2xl space-y-6">
      {canManage && (
        <form onSubmit={handlePost} className="rounded-card border border-line bg-white p-5 space-y-3">
          <h3 className="font-display text-lg text-ink">Post an announcement</h3>
          <input
            required
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none"
          />
          <textarea
            required
            placeholder="What do your students need to know?"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none resize-y"
          />
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button disabled={posting} className="rounded-card bg-indigo text-white px-4 py-2 text-sm font-medium hover:bg-indigo-600 disabled:opacity-60">
            {posting ? 'Posting…' : 'Post announcement'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-ink/50">Loading…</p>
      ) : items.length === 0 ? (
        <EmptyState title="No announcements yet" hint={canManage ? 'Post one above to notify your class.' : 'Check back later.'} />
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <div key={a.id} className="rounded-card border border-line bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <h4 className="font-display text-lg text-ink">{a.title}</h4>
                {canManage && (
                  <button onClick={() => handleDelete(a.id)} className="text-xs text-rose-500 hover:underline shrink-0">
                    Delete
                  </button>
                )}
              </div>
              <p className="mt-2 text-ink/70 whitespace-pre-wrap leading-relaxed">{a.body}</p>
              <p className="mt-3 text-xs text-ink/40 font-mono">
                {a.author.name} · {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MaterialsTab({ classId, canManage }: { classId: string; canManage: boolean }) {
  const [items, setItems] = useState<DocItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/classes/${classId}/documents`);
    setItems(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [classId]);

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!file) {
      setError('Choose a file to upload.');
      return;
    }
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title);
    const res = await fetch(`/api/classes/${classId}/documents`, { method: 'POST', body: fd });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setFile(null);
    setTitle('');
    const input = document.getElementById('file-input') as HTMLInputElement | null;
    if (input) input.value = '';
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this file for everyone in the class?')) return;
    await fetch(`/api/documents/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="max-w-2xl space-y-6">
      {canManage && (
        <form onSubmit={handleUpload} className="rounded-card border border-line bg-white p-5 space-y-3">
          <h3 className="font-display text-lg text-ink">Upload material</h3>
          <input
            placeholder="Title (optional — defaults to file name)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none"
          />
          <input
            id="file-input"
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm text-ink/70 file:mr-3 file:rounded-card file:border-0 file:bg-indigo-50 file:text-indigo-500 file:px-3 file:py-2 file:font-medium"
          />
          <p className="text-xs text-ink/40">Up to 20MB per file.</p>
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button disabled={uploading} className="rounded-card bg-indigo text-white px-4 py-2 text-sm font-medium hover:bg-indigo-600 disabled:opacity-60">
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-ink/50">Loading…</p>
      ) : items.length === 0 ? (
        <EmptyState title="No materials yet" hint={canManage ? 'Upload a file above to share with your class.' : 'Your teacher hasn\u2019t shared any files yet.'} />
      ) : (
        <div className="rounded-card border border-line bg-white divide-y divide-line">
          {items.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="min-w-0">
                <div className="font-medium text-ink truncate">{d.title}</div>
                <div className="text-xs text-ink/40 font-mono mt-0.5">
                  {formatBytes(d.sizeBytes)} · {d.uploader.name} · {formatDistanceToNow(new Date(d.createdAt), { addSuffix: true })}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <a
                  href={`/api/documents/${d.id}/download`}
                  className="text-sm font-medium text-indigo hover:underline"
                >
                  Download
                </a>
                {canManage && (
                  <button onClick={() => handleDelete(d.id)} className="text-xs text-rose-500 hover:underline">
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LinksTab({ classId, canManage }: { classId: string; canManage: boolean }) {
  const [items, setItems] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [posting, setPosting] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/classes/${classId}/links`);
    setItems(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [classId]);

  async function handlePost(e: FormEvent) {
    e.preventDefault();
    setError('');
    setPosting(true);
    const res = await fetch(`/api/classes/${classId}/links`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, url, note }),
    });
    const data = await res.json();
    setPosting(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setTitle('');
    setUrl('');
    setNote('');
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this link?')) return;
    await fetch(`/api/links/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="max-w-2xl space-y-6">
      {canManage && (
        <form onSubmit={handlePost} className="rounded-card border border-line bg-white p-5 space-y-3">
          <h3 className="font-display text-lg text-ink">Share a link</h3>
          <input
            required
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none"
          />
          <input
            required
            placeholder="https://…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none"
          />
          <input
            placeholder="Note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none"
          />
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button disabled={posting} className="rounded-card bg-indigo text-white px-4 py-2 text-sm font-medium hover:bg-indigo-600 disabled:opacity-60">
            {posting ? 'Sharing…' : 'Share link'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-ink/50">Loading…</p>
      ) : items.length === 0 ? (
        <EmptyState title="No links shared yet" />
      ) : (
        <div className="rounded-card border border-line bg-white divide-y divide-line">
          {items.map((l) => (
            <div key={l.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="min-w-0">
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo hover:underline truncate block">
                  {l.title}
                </a>
                {l.note && <div className="text-sm text-ink/50 mt-0.5">{l.note}</div>}
                <div className="text-xs text-ink/40 font-mono mt-0.5">
                  {l.author.name} · {formatDistanceToNow(new Date(l.createdAt), { addSuffix: true })}
                </div>
              </div>
              {canManage && (
                <button onClick={() => handleDelete(l.id)} className="text-xs text-rose-500 hover:underline shrink-0">
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RosterTab({ roster }: { roster: { id: string; name: string; email: string; joinedAt: string }[] }) {
  if (roster.length === 0) {
    return <EmptyState title="No students enrolled yet" hint="Share your class code so students can join." />;
  }
  return (
    <div className="rounded-card border border-line bg-white divide-y divide-line max-w-2xl">
      {roster.map((s) => (
        <div key={s.id} className="flex items-center justify-between px-5 py-3.5">
          <div>
            <div className="font-medium text-ink">{s.name}</div>
            <div className="text-sm text-ink/50">{s.email}</div>
          </div>
          <div className="text-xs text-ink/40 font-mono">
            joined {formatDistanceToNow(new Date(s.joinedAt), { addSuffix: true })}
          </div>
        </div>
      ))}
    </div>
  );
}

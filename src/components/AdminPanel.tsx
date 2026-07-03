'use client';

import { useEffect, useState, FormEvent } from 'react';
import EmptyState from '@/components/EmptyState';

type UserRow = { id: string; name: string; email: string; role: string; createdAt: string };
type ClassRow = {
  id: string;
  name: string;
  code: string;
  subject: string | null;
  teacher: { id: string; name: string; email: string };
  _count: { enrollments: number };
};

export default function AdminPanel() {
  const [tab, setTab] = useState<'users' | 'classes'>('users');
  const [users, setUsers] = useState<UserRow[]>([]);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    const [u, c] = await Promise.all([
      fetch('/api/admin/users').then((r) => r.json()),
      fetch('/api/admin/classes').then((r) => r.json()),
    ]);
    setUsers(u);
    setClasses(c);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  const teachers = users.filter((u) => u.role === 'TEACHER');

  return (
    <div className="mt-8">
      <div className="flex gap-1 border-b border-line">
        {(['users', 'classes'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize ${
              tab === t ? 'text-indigo tab-underline' : 'text-ink/50 hover:text-ink/80'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-ink/50 mt-8">Loading…</p>
      ) : tab === 'users' ? (
        <UsersTab users={users} onChange={loadAll} />
      ) : (
        <ClassesTab classes={classes} teachers={teachers} onChange={loadAll} />
      )}
    </div>
  );
}

function UsersTab({ users, onChange }: { users: UserRow[]; onChange: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setName('');
    setEmail('');
    setPassword('');
    setRole('STUDENT');
    onChange();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this account? This cannot be undone.')) return;
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    onChange();
  }

  return (
    <div className="mt-6 grid lg:grid-cols-[1fr_320px] gap-8">
      <div className="rounded-card border border-line bg-white overflow-hidden">
        {users.length === 0 ? (
          <EmptyState title="No accounts yet" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/40 font-mono text-xs uppercase border-b border-line">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-line last:border-0">
                  <td className="px-5 py-3 font-medium text-ink">{u.name}</td>
                  <td className="px-5 py-3 text-ink/60">{u.email}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs rounded-full bg-indigo-50 text-indigo-500 px-2 py-0.5 font-medium capitalize">
                      {u.role.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => handleDelete(u.id)} className="text-rose-500 hover:underline text-xs font-medium">
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <form onSubmit={handleCreate} className="rounded-card border border-line bg-white p-5 h-fit space-y-4">
        <h3 className="font-display text-lg text-ink">Add account</h3>
        <input required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)}
          className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none" />
        <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none" />
        <input required type="password" minLength={8} placeholder="Temporary password" value={password} onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none" />
        <select value={role} onChange={(e) => setRole(e.target.value)}
          className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none">
          <option value="STUDENT">Student</option>
          <option value="TEACHER">Teacher</option>
          <option value="ADMIN">Admin</option>
        </select>
        {error && <p className="text-xs text-rose-600">{error}</p>}
        <button disabled={submitting} className="w-full rounded-card bg-indigo text-white py-2 text-sm font-medium hover:bg-indigo-600 disabled:opacity-60">
          {submitting ? 'Adding…' : 'Add account'}
        </button>
      </form>
    </div>
  );
}

function ClassesTab({
  classes,
  teachers,
  onChange,
}: {
  classes: ClassRow[];
  teachers: UserRow[];
  onChange: () => void;
}) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [subject, setSubject] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!teacherId) {
      setError('Select a teacher.');
      return;
    }
    setSubmitting(true);
    const res = await fetch('/api/admin/classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, code, subject, teacherId }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setName('');
    setCode('');
    setSubject('');
    setTeacherId('');
    onChange();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this class and all its materials? This cannot be undone.')) return;
    await fetch(`/api/admin/classes/${id}`, { method: 'DELETE' });
    onChange();
  }

  return (
    <div className="mt-6 grid lg:grid-cols-[1fr_320px] gap-8">
      <div className="rounded-card border border-line bg-white overflow-hidden">
        {classes.length === 0 ? (
          <EmptyState title="No classes yet" hint="Create one using the form." />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/40 font-mono text-xs uppercase border-b border-line">
                <th className="px-5 py-3 font-medium">Class</th>
                <th className="px-5 py-3 font-medium">Teacher</th>
                <th className="px-5 py-3 font-medium">Students</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {classes.map((c) => (
                <tr key={c.id} className="border-b border-line last:border-0">
                  <td className="px-5 py-3">
                    <div className="font-medium text-ink">{c.name}</div>
                    <div className="text-xs text-ink/40 font-mono">{c.code}</div>
                  </td>
                  <td className="px-5 py-3 text-ink/60">{c.teacher.name}</td>
                  <td className="px-5 py-3 text-ink/60">{c._count.enrollments}</td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => handleDelete(c.id)} className="text-rose-500 hover:underline text-xs font-medium">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <form onSubmit={handleCreate} className="rounded-card border border-line bg-white p-5 h-fit space-y-4">
        <h3 className="font-display text-lg text-ink">Create class</h3>
        <input required placeholder="Class name" value={name} onChange={(e) => setName(e.target.value)}
          className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none" />
        <input required placeholder="Class code (e.g. BIO101-A)" value={code} onChange={(e) => setCode(e.target.value)}
          className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none" />
        <input placeholder="Subject (optional)" value={subject} onChange={(e) => setSubject(e.target.value)}
          className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none" />
        <select required value={teacherId} onChange={(e) => setTeacherId(e.target.value)}
          className="w-full rounded-card border border-line px-3 py-2 text-sm focus:border-indigo focus:outline-none">
          <option value="">Assign teacher…</option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        {teachers.length === 0 && (
          <p className="text-xs text-amber-600">Add a teacher account first.</p>
        )}
        {error && <p className="text-xs text-rose-600">{error}</p>}
        <button disabled={submitting} className="w-full rounded-card bg-indigo text-white py-2 text-sm font-medium hover:bg-indigo-600 disabled:opacity-60">
          {submitting ? 'Creating…' : 'Create class'}
        </button>
      </form>
    </div>
  );
}

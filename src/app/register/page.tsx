'use client';

import { useState, FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Something went wrong.');
      setLoading(false);
      return;
    }

    const signInRes = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);
    if (signInRes?.error) {
      router.push('/login');
      return;
    }
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16 bg-paper">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="text-sm tracking-[0.2em] uppercase text-indigo font-mono">Campus LMS</div>
        </div>
        <h2 className="font-display text-3xl text-ink mb-1">Create your account</h2>
        <p className="text-ink/60 mb-8">Join as a student or an instructor.</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-2 rounded-card border border-line bg-white p-1">
            {(['STUDENT', 'TEACHER'] as const).map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setRole(r)}
                className={`rounded-[6px] py-2 text-sm font-medium transition-colors ${
                  role === r ? 'bg-indigo text-white' : 'text-ink/60 hover:bg-indigo-50'
                }`}
              >
                {r === 'STUDENT' ? 'Student' : 'Instructor'}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-ink/70 mb-1.5" htmlFor="name">Full name</label>
            <input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-card border border-line bg-white px-4 py-2.5 focus:border-indigo focus:outline-none"
              placeholder="Jordan Lee"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink/70 mb-1.5" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-card border border-line bg-white px-4 py-2.5 focus:border-indigo focus:outline-none"
              placeholder="you@campus.edu"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink/70 mb-1.5" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-card border border-line bg-white px-4 py-2.5 focus:border-indigo focus:outline-none"
              placeholder="At least 8 characters"
            />
          </div>

          {error && (
            <p className="text-sm text-rose-600 bg-rose-100 border border-rose-500/20 rounded-card px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-card bg-indigo px-4 py-2.5 text-white font-medium hover:bg-indigo-600 transition-colors disabled:opacity-60"
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>

          <p className="text-center text-sm text-ink/60">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo font-medium hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

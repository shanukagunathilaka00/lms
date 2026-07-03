'use client';

import { useState, FormEvent, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError('Email or password is incorrect.');
      return;
    }
    router.push(params.get('callbackUrl') || '/dashboard');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-ink/70 mb-1.5" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-card border border-line bg-white px-4 py-2.5 text-ink placeholder:text-ink/30 focus:border-indigo focus:outline-none"
          placeholder="you@campus.edu"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-ink/70 mb-1.5" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-card border border-line bg-white px-4 py-2.5 text-ink placeholder:text-ink/30 focus:border-indigo focus:outline-none"
          placeholder="••••••••"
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
        {loading ? 'Signing in…' : 'Sign in'}
      </button>

      <div className="rounded-card border border-line bg-amber-100/40 px-4 py-3 text-xs text-ink/60 font-mono leading-relaxed">
        Demo accounts (password: password123)<br />
        admin@campus.edu · teacher@campus.edu · student@campus.edu
      </div>

      <p className="text-center text-sm text-ink/60">
        New here?{' '}
        <Link href="/register" className="text-indigo font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left: brand / editorial panel */}
      <div className="hidden lg:flex flex-col justify-between bg-indigo-700 text-paper px-14 py-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]" style={{
          backgroundImage: 'repeating-linear-gradient(transparent, transparent 34px, currentColor 34px, currentColor 35px)',
        }} />
        <div className="relative">
          <div className="text-sm tracking-[0.2em] uppercase text-amber-100/80 font-mono">Campus LMS</div>
          <h1 className="mt-6 font-display text-5xl leading-[1.1] italic text-white">
            The class,<br />collected.
          </h1>
          <p className="mt-6 max-w-sm text-paper/70 leading-relaxed">
            One roll book for materials, announcements, and links —
            so nothing sent to a class ever gets lost in someone's inbox.
          </p>
        </div>
        <div className="relative flex gap-8 text-sm text-paper/60 font-mono">
          <div>
            <div className="text-2xl font-display italic text-white">01</div>
            Upload & share materials
          </div>
          <div>
            <div className="text-2xl font-display italic text-white">02</div>
            Post announcements
          </div>
          <div>
            <div className="text-2xl font-display italic text-white">03</div>
            Share reference links
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 text-center">
            <div className="text-sm tracking-[0.2em] uppercase text-indigo font-mono">Campus LMS</div>
          </div>
          <h2 className="font-display text-3xl text-ink mb-1">Welcome back</h2>
          <p className="text-ink/60 mb-8">Sign in to your class workspace.</p>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

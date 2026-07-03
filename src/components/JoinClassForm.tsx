'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function JoinClassForm() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/enroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setCode('');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-card border border-line bg-white p-4 flex flex-col gap-2 w-full sm:w-auto">
      <div className="flex gap-2">
        <input
          required
          placeholder="Class code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="rounded-card border border-line px-3 py-2 text-sm font-mono focus:border-indigo focus:outline-none w-40"
        />
        <button disabled={loading} className="rounded-card bg-indigo text-white px-4 py-2 text-sm font-medium hover:bg-indigo-600 disabled:opacity-60 whitespace-nowrap">
          {loading ? 'Joining…' : 'Join class'}
        </button>
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </form>
  );
}

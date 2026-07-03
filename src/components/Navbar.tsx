'use client';

import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';

const roleHome: Record<string, string> = {
  ADMIN: '/admin',
  TEACHER: '/teacher',
  STUDENT: '/student',
};

export default function Navbar({
  name,
  role,
}: {
  name: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
}) {
  const pathname = usePathname();

  return (
    <header className="border-b border-line bg-paper/90 backdrop-blur sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href={roleHome[role]} className="flex items-center gap-2">
          <span className="text-sm tracking-[0.2em] uppercase text-indigo font-mono">Campus</span>
          <span className="text-xs rounded-full bg-amber-100 text-amber-600 px-2 py-0.5 font-medium capitalize">
            {role.toLowerCase()}
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <span className="text-sm text-ink/60 hidden sm:inline">{name}</span>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="text-sm font-medium text-ink/70 hover:text-rose-600 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}

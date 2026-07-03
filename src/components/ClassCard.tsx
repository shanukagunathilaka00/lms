import Link from 'next/link';

export default function ClassCard({
  href,
  name,
  code,
  subject,
  meta,
}: {
  href: string;
  name: string;
  code: string;
  subject?: string | null;
  meta?: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-card border border-line bg-white overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all"
    >
      <div className="h-2 bg-indigo group-hover:bg-amber transition-colors" />
      <div className="p-5">
        <div className="text-xs font-mono uppercase tracking-wide text-ink/40">{code}</div>
        <h3 className="mt-1 font-display text-xl text-ink leading-snug">{name}</h3>
        {subject && <div className="mt-1 text-sm text-ink/50">{subject}</div>}
        {meta && <div className="mt-4 text-xs text-ink/40 font-mono">{meta}</div>}
      </div>
    </Link>
  );
}

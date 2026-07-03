export default function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-card border border-dashed border-line px-6 py-10 text-center">
      <p className="text-ink/60 font-medium">{title}</p>
      {hint && <p className="text-sm text-ink/40 mt-1">{hint}</p>}
    </div>
  );
}

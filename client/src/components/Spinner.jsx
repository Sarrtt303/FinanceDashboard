export default function Spinner() {
  return (
    <div className="flex min-h-75 items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex items-center gap-3 text-slate-700">
        <div className="h-7 w-7 animate-spin rounded-full border-4 border-slate-300 border-t-slate-900" />
        <span className="text-sm font-medium">Loading…</span>
      </div>
    </div>
  );
}

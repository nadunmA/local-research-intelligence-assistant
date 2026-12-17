export default function MetricCard({ label, value, subtitle, accent = false }) {
  return (
    <div
      className={`bg-white rounded-2xl border p-4 shadow-sm ${
        accent ? "border-indigo-200 ring-1 ring-indigo-50" : "border-slate-200"
      }`}
    >
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p
        className={`text-2xl font-semibold mt-1 tracking-tight ${
          accent ? "text-indigo-600" : "text-slate-900"
        }`}
      >
        {value}
      </p>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
  );
}

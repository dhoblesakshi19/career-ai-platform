import { useEffect, useState } from "react";
import { getStats } from "../api";
import { Briefcase, Clock, CheckCircle2, XCircle } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    applied: 0,
    interview: 0,
    selected: 0,
    rejected: 0,
  });

  useEffect(() => {
    getStats()
      .then((res) => setStats(res.data))
      .catch((err) => console.error("Failed to fetch stats:", err));
  }, []);

  const cards = [
    { label: "Total Applications", value: stats.total, icon: Briefcase, color: "bg-indigo-50 text-indigo-600" },
    { label: "Applied", value: stats.applied, icon: Clock, color: "bg-blue-50 text-blue-600" },
    { label: "Interviews", value: stats.interview, icon: CheckCircle2, color: "bg-amber-50 text-amber-600" },
    { label: "Selected", value: stats.selected, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600" },
    { label: "Rejected", value: stats.rejected, icon: XCircle, color: "bg-rose-50 text-rose-600" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-sm text-slate-500">{card.label}</p>
              <p className="text-3xl font-bold text-slate-800 mt-1">{card.value}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
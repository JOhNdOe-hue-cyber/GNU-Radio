import { ReactNode } from "react";

interface StatCardProps {
  value: string;
  label: string;
  icon?: ReactNode;
}

export default function StatCard({ value, label, icon }: StatCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all duration-200 rounded-2xl p-6 text-center cursor-default group">
      {icon && (
        <div className="flex justify-center text-slate-400 dark:text-slate-500 group-hover:text-blue-500 transition-colors duration-200 mb-3">{icon}</div>
      )}
      <p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">{label}</p>
    </div>
  );
}

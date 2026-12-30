import { ReactNode } from "react";
import { Info, CheckCircle2, AlertTriangle } from "lucide-react";

interface AnnotationCardProps {
  title: string;
  children: ReactNode;
  variant?: "info" | "success" | "warning";
}

const variantConfig = {
  info: {
    border: "border-blue-500",
    bg: "bg-blue-50 dark:bg-blue-900/20",
    iconClass: "text-blue-600 dark:text-blue-400",
    Icon: Info,
  },
  success: {
    border: "border-emerald-500",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    iconClass: "text-emerald-600 dark:text-emerald-400",
    Icon: CheckCircle2,
  },
  warning: {
    border: "border-amber-500",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    iconClass: "text-amber-600 dark:text-amber-400",
    Icon: AlertTriangle,
  },
};

export default function AnnotationCard({
  title,
  children,
  variant = "info",
}: AnnotationCardProps) {
  const { border, bg, iconClass, Icon } = variantConfig[variant];

  return (
    <div className={`rounded-xl border-l-4 p-6 ${border} ${bg}`}>
      <div className="flex items-center">
        <Icon className={`w-5 h-5 flex-shrink-0 ${iconClass}`} />
        <h3 className="font-bold text-slate-900 dark:text-slate-100 ml-2">
          {title}
        </h3>
      </div>
      <div className="mt-3 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
        {children}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

const STEPS = [
  { path: "/tour/problem", label: "The Problem", step: 1 },
  { path: "/tour/how-it-works", label: "How It Works", step: 2 },
  { path: "/tour/results", label: "The Results", step: 3 },
  { path: "/tour/team", label: "Team", step: 4 },
];

export default function TourNavigation() {
  const pathname = usePathname();
  const currentIndex = STEPS.findIndex((s) => s.path === pathname);

  const backHref = currentIndex <= 0 ? "/" : STEPS[currentIndex - 1].path;
  const nextHref =
    currentIndex >= STEPS.length - 1 ? "/data" : STEPS[currentIndex + 1].path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 backdrop-blur-lg bg-white/80 dark:bg-slate-950/80 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Back Button */}
        <div>
          <Link
            href={backHref}
            className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </Link>
        </div>

        {/* Center: Step Dots + Skip Link */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            {STEPS.map((step, index) => (
              <Link key={step.path} href={step.path} aria-label={step.label}>
                <span
                  className={`block w-2.5 h-2.5 rounded-full transition-colors ${
                    index === currentIndex
                      ? "bg-blue-600"
                      : "bg-slate-300 dark:bg-slate-600"
                  }`}
                />
              </Link>
            ))}
          </div>
          <Link
            href="/data"
            className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            Skip to Data →
          </Link>
        </div>

        {/* Next Button */}
        <div>
          <Link
            href={nextHref}
            className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            {currentIndex >= STEPS.length - 1 ? "View Data" : "Next"}
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </nav>
  );
}

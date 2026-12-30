"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface TeamCardProps {
  name: string;
  role: string;
  bio: string;
  contributions: string[];
  imageUrl?: string;
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length === 0) return "";
  const first = words[0][0] ?? "";
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export default function TeamCard({
  name,
  role,
  bio,
  contributions,
  imageUrl,
}: TeamCardProps) {
  return (
    <motion.div
      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all duration-200 p-8 flex flex-col gap-4"
    >
      {/* Photo / Initials */}
      <div className="flex justify-center">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            width={96}
            height={96}
            className="rounded-full object-cover mx-auto border-4 border-blue-100 dark:border-slate-700"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto flex items-center justify-center text-2xl font-black text-slate-600 dark:text-slate-300">
            {getInitials(name)}
          </div>
        )}
      </div>

      {/* Name */}
      <h3 className="text-xl font-bold text-slate-900 dark:text-white text-center">
        {name}
      </h3>

      {/* Role Badge */}
      <div className="flex justify-center">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
          {role}
        </span>
      </div>

      {/* Bio */}
      <p className="text-sm text-slate-600 dark:text-slate-400 text-center leading-relaxed">
        {bio}
      </p>

      {/* Contributions */}
      {contributions.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mt-2">
            Contributions
          </p>
          <ul className="space-y-1 mt-2">
            {contributions.map((contribution, index) => (
              <li
                key={index}
                className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2"
              >
                <span className="text-blue-500 mt-0.5">•</span>
                {contribution}
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}

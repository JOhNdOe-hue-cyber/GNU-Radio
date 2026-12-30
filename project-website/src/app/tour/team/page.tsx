"use client";

import PageWrapper from "@/components/PageWrapper";
import TeamCard from "@/components/TeamCard";
import ReferenceLibrary from "@/components/ReferenceLibrary";
import { motion } from "framer-motion";
import { GraduationCap, ExternalLink, FileDown, Radio } from "lucide-react";

// Edit this to update team info
const TEAM_MEMBERS = [
  {
    name: "Balfour Osei-Darko",
    role: "Lead Engineer",
    bio: "Designed the OFDM transceiver architecture, implemented GNU Radio flowgraphs, and built the performance analysis pipeline.",
    contributions: [
      "OFDM TX/RX flowgraph design",
      "BER/PAPR performance testing",
      "Website development",
    ],
    imageUrl: undefined,
  },
  {
    name: "Eric",
    role: "RF Engineer",
    bio: "Configured the transmit/receive setup and assisted with two-laptop wireless testing.",
    contributions: [
      "PlutoSDR hardware configuration",
      "Wireless TX/RX testing",
      "RF calibration",
    ],
    imageUrl: undefined,
  },
  {
    name: "Team Member 3",
    role: "Signal Processing",
    bio: "Developed channel models and statistical analysis for BER characterization across multipath environments.",
    contributions: [
      "Channel model simulation",
      "Statistical analysis",
      "Data visualization",
    ],
    imageUrl: undefined,
  },
] as const;

const ADVISOR = {
  name: "Dr. Popescu",
  role: "Faculty Advisor",
  bio: "Electrical & Computer Engineering Department. Guided the project from simulation to hardware implementation.",
  contributions: [
    "Technical mentorship",
    "Project guidance",
    "Academic review",
  ],
  imageUrl: undefined,
} as const;

export default function TeamPage() {
  return (
    <PageWrapper className="flex flex-col min-h-screen bg-white dark:bg-slate-950">
      {/* Section 1 - Header */}
      <section className="bg-slate-50 dark:bg-slate-950 py-24 relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mb-6"
          >
            <Radio size={14} /> Step 4 of 4
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.2 }}
            className="text-4xl md:text-6xl font-bold mb-6 text-slate-900 dark:text-white"
          >
            Meet the Team
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.2 }}
            className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto"
          >
            ENGT 434/435W Senior Design, Spring 2026 — Old Dominion University
          </motion.p>
        </div>
      </section>

      {/* Section 2 - Team Grid */}
      <section className="py-16 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="text-3xl font-bold text-slate-900 dark:text-white text-center mb-10"
          >
            The Engineers
          </motion.h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {TEAM_MEMBERS.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
              >
                <TeamCard
                  name={member.name}
                  role={member.role}
                  bio={member.bio}
                  contributions={[...member.contributions]}
                  imageUrl={member.imageUrl}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3 - Advisor */}
      <section className="py-12 bg-slate-50 dark:bg-slate-950/50">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="text-3xl font-bold text-slate-900 dark:text-white text-center mb-8"
          >
            Faculty Advisor
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="max-w-sm mx-auto ring-2 ring-blue-500/30 rounded-3xl"
          >
            <TeamCard
              name={ADVISOR.name}
              role={ADVISOR.role}
              bio={ADVISOR.bio}
              contributions={[...ADVISOR.contributions]}
              imageUrl={ADVISOR.imageUrl}
            />
          </motion.div>
        </div>
      </section>

      {/* Section 4 - Project Context */}
      <section className="py-12 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                <GraduationCap size={24} />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Project Context
              </h2>
            </div>

            <dl className="space-y-4">
              {[
                { label: "Course", value: "ENGT 434/435W Senior Design Project" },
                { label: "Institution", value: "Old Dominion University" },
                { label: "Semester", value: "Spring 2026" },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                  <dt className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 sm:w-28 flex-shrink-0">
                    {label}
                  </dt>
                  <dd className="text-slate-800 dark:text-slate-200 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </section>

      {/* Section 5 - Downloads & Links */}
      <section className="py-12 bg-slate-50 dark:bg-slate-950/50">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="text-2xl font-bold text-slate-900 dark:text-white mb-8"
          >
            Resources
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="flex flex-col sm:flex-row justify-center gap-4"
          >
            <a
              href="/references/project_objectives.pdf"
              download
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm"
            >
              <FileDown size={16} />
              Download Technical Paper
            </a>

            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm transition-colors"
            >
              <ExternalLink size={16} />
              View Source Code
            </a>
          </motion.div>
        </div>
      </section>

      {/* Section 6 - References */}
      <section className="py-12 bg-slate-50 dark:bg-slate-950/50">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="text-2xl font-bold text-slate-900 dark:text-white text-center mb-8"
          >
            References
          </motion.h2>
          <ReferenceLibrary />
        </div>
      </section>
    </PageWrapper>
  );
}

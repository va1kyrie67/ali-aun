'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { workDisciplines, WorkDisciplineItem } from '@/data/siteData';

interface WorkIndexListProps {
  onOpenSpecs: (specKey: string) => void;
}

export default function WorkIndexList({ onOpenSpecs }: WorkIndexListProps) {
  return (
    <section className="px-[var(--pad)] py-16 sm:py-32 max-w-7xl mx-auto bg-[#070707] text-[#EFE9DC] border-t border-[rgba(239,233,220,0.14)]">
      {/* Section Header with Staggered Scroll Reveal */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-4 sm:mb-16 pb-8 border-b border-[rgba(239,233,220,0.14)]"
      >
        <div>
          <span className="text-xs uppercase tracking-widest text-[#8A867D] font-mono block mb-2">
            Discipline Index &bull; 08 Production Systems
          </span>
          <h2 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-[#EFE9DC] leading-[0.95]">
            Engineering Directory.
          </h2>
        </div>
        <p className="max-w-xs text-sm text-[#8A867D] leading-relaxed font-sans">
          Complete register of validated architectures, SQA launch passes, email systems, and autonomous engines.
        </p>
      </motion.div>

      {/* 8 Disciplines Rows List with Progressive Staggered Scroll Entrance */}
      <div className="divide-y divide-[rgba(239,233,220,0.12)] border-b border-[rgba(239,233,220,0.12)]">
        {workDisciplines.map((item: WorkDisciplineItem, i: number) => {
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onOpenSpecs(item.specKey)}
              className="group py-4 sm:py-10 flex items-center justify-between gap-4 sm:gap-6 cursor-pointer transition-colors hover:bg-[#EFE9DC]/[0.02] px-2 sm:px-4 -mx-2 sm:-mx-4 rounded-lg"
            >
              {/* Left Column: Number + Title + Subtitle */}
              <div className="min-w-0 flex items-center gap-4 sm:gap-10">
                <span className="font-serif text-2xl sm:text-4xl text-[#8A867D] group-hover:text-[#EFE9DC] transition-colors shrink-0 w-8 sm:w-10">
                  {item.number}
                </span>

                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-serif text-xl sm:text-4xl text-[#EFE9DC] tracking-tight group-hover:translate-x-1 transition-transform duration-300">
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-[#8A867D] group-hover:text-[#B9BCC2] transition-colors mt-1 sm:mt-1.5 max-w-2xl line-clamp-1 sm:line-clamp-none font-sans leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>
              </div>

              {/* Right Column: View Case Study Trigger */}
              <div className="shrink-0 flex items-center gap-4">
                <button
                  type="button"
                  aria-label={`View case study: ${item.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenSpecs(item.specKey);
                  }}
                  className="btn-editorial text-xs sm:text-sm !py-0 !px-0 !w-11 !h-11 justify-center sm:!w-auto sm:!h-auto sm:!py-2.5 sm:!px-5"
                >
                  <span className="hidden sm:inline">View case study</span>
                  <span>&rarr;</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

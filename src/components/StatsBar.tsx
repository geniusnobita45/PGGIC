import React from 'react';
import { STATS_DATA } from '../data/schoolData';
import { GraduationCap, Users, UserCheck, Trophy, School } from 'lucide-react';

interface StatsBarProps {
  variant?: 'light' | 'dark';
}

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  GraduationCap,
  Users,
  UserCheck,
  Trophy,
  School,
};

export const StatsBar: React.FC<StatsBarProps> = ({ variant = 'light' }) => {
  const isDark = variant === 'dark';

  return (
    <div
      className={`max-w-7xl mx-auto rounded-xl p-6 sm:p-8 font-sans ${
        isDark
          ? 'bg-[#081B33] text-white border border-slate-800 shadow-xl'
          : 'bg-white text-slate-800 shadow-xl border border-slate-100'
      }`}
    >
      <div className="grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-2 divide-y md:divide-y-0 md:divide-x divide-slate-200/60 dark:divide-slate-800">
        {STATS_DATA.map((stat, idx) => {
          const IconComponent = iconMap[stat.icon] || GraduationCap;
          return (
            <div
              key={idx}
              className={`flex items-center gap-3 md:justify-center px-2 pt-4 md:pt-0 ${
                idx === 0 ? 'border-t-0' : ''
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600'
                }`}
              >
                <IconComponent className="w-5 h-5" />
              </div>

              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-amber-500 leading-none">
                  {stat.number}
                </span>
                <span className={`text-xs font-medium mt-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {stat.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

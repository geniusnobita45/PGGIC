import React from 'react';
import { Facebook, MapPin, GraduationCap, ExternalLink, School } from 'lucide-react';
import { SCHOOL_PROFILE } from '../data/schoolData';

interface FooterProps {
  setActiveTab: (tabId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#031428] text-slate-300 pt-16 pb-8 border-t border-slate-800/80 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-3 group text-left"
            >
              <div className="w-11 h-11 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full p-[2px]">
                <div className="w-full h-full bg-[#031428] rounded-full flex flex-col items-center justify-center border border-amber-300/40">
                  <span className="font-serif font-black text-amber-400 text-sm">PG</span>
                  <span className="text-[6px] text-amber-300 font-bold">IC</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-sm font-bold text-white tracking-tight leading-tight">
                  PANDIT GURU PRASAD
                </span>
                <span className="font-serif text-sm font-bold text-white tracking-tight leading-tight">
                  GAYA PRASAD INTER COLLEGE
                </span>
                <span className="text-[9px] font-bold text-amber-400 tracking-[0.2em] uppercase leading-tight mt-1">
                  NAURANGA · KANPUR NAGAR
                </span>
              </div>
            </button>

            <p className="text-xs leading-relaxed text-slate-400">
              A co-educational day school serving classes VI–XII in Nauranga, Kanpur Nagar. The website combines verified public profile information with a modern educational presentation.
            </p>

            <a
              href={SCHOOL_PROFILE.facebook}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-amber-400 transition-colors"
            >
              <Facebook className="w-4 h-4" />
              Official Facebook page
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="space-y-4">
            <h4 className="text-white font-semibold text-sm tracking-wide">Explore</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-400">
              {[
                ['Home', 'home'],
                ['About Us', 'about'],
                ['Academics', 'academics'],
                ['Admissions', 'admissions'],
                ['Student Life', 'campus-life'],
                ['Facilities', 'facilities'],
                ['Gallery', 'gallery'],
                ['Contact', 'contact'],
              ].map(([label, tab]) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className="text-left hover:text-amber-400 transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-white font-semibold text-sm tracking-wide">College Profile</h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-start gap-3">
                <GraduationCap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Established {SCHOOL_PROFILE.established} · Classes {SCHOOL_PROFILE.classes}</span>
              </div>
              <div className="flex items-start gap-3">
                <School className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{SCHOOL_PROFILE.type} · UDISE {SCHOOL_PROFILE.udise}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{SCHOOL_PROFILE.location}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-white font-semibold text-sm tracking-wide">Public Information Sources</h4>
            <p className="text-xs leading-relaxed text-slate-400">
              Confirm session-specific admission dates, fees, subject combinations, staff details and facilities directly with the college before publication or enrolment.
            </p>
            <div className="space-y-2 text-xs">
              <a href={SCHOOL_PROFILE.publicProfiles.schoolsOrg} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-slate-300 hover:text-amber-400">
                Schools.org.in profile <ExternalLink className="w-3 h-3" />
              </a>
              <a href={SCHOOL_PROFILE.publicProfiles.ddZone} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-slate-300 hover:text-amber-400">
                School.DD.Zone profile <ExternalLink className="w-3 h-3" />
              </a>
              <a href={SCHOOL_PROFILE.publicProfiles.justDial} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-slate-300 hover:text-amber-400">
                Justdial listing <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>© {currentYear} {SCHOOL_PROFILE.name}. Website prototype.</p>
          <p>Official photographs and contact details should be approved by the college before launch.</p>
        </div>
      </div>
    </footer>
  );
};

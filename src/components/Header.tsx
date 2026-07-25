import React, { useState } from 'react';
import { NAV_ITEMS, SCHOOL_PROFILE } from '../data/schoolData';
import { ArrowRight, Menu, X, MapPin, GraduationCap, School } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tabId: string) => void;
  onOpenApplyModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, onOpenApplyModal }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header id="site-header" className="sticky top-0 z-50 shadow-lg font-sans">
      <div className="bg-[#031428] text-slate-300 text-xs py-1.5 px-4 border-b border-slate-800/80 hidden lg:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              {SCHOOL_PROFILE.location}
            </span>
            <span className="flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
              Established {SCHOOL_PROFILE.established}
            </span>
            <span className="flex items-center gap-1.5">
              <School className="w-3.5 h-3.5 text-amber-400" />
              UDISE {SCHOOL_PROFILE.udise}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <button onClick={() => setActiveTab('admissions')} className="hover:text-amber-400 transition-colors">
              Admission Information
            </button>
            <span>|</span>
            <button onClick={() => setActiveTab('contact')} className="hover:text-amber-400 transition-colors">
              Visit & Enquiry
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[#081B33] text-white py-3 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 cursor-pointer group select-none text-left"
            aria-label="Go to homepage"
          >
            <div className="relative w-12 h-12 flex items-center justify-center bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 rounded-full p-[2px] shadow-md group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#031428] rounded-full flex flex-col items-center justify-center relative overflow-hidden border border-amber-300/40">
                <svg className="absolute inset-0 w-full h-full text-amber-400/20" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
                  <path d="M50,10 A40,40 0 0,0 10,50 A40,40 0 0,0 50,90 A40,40 0 0,0 90,50 A40,40 0 0,0 50,10 Z M50,15 A35,35 0 0,1 85,50 A35,35 0 0,1 50,85 A35,35 0 0,1 15,50 A35,35 0 0,1 50,15 Z" />
                </svg>
                <span className="font-serif font-black text-amber-400 text-base tracking-tighter drop-shadow-sm">PG</span>
                <span className="text-[6px] text-amber-300 font-bold uppercase tracking-widest -mt-0.5">IC</span>
              </div>
            </div>

            <div className="flex flex-col max-w-[230px] sm:max-w-[340px]">
              <span className="font-serif text-sm sm:text-lg font-bold tracking-tight text-white leading-tight">
                PANDIT GURU PRASAD GAYA PRASAD
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold text-amber-400 tracking-[0.2em] uppercase leading-tight">
                INTER COLLEGE · NAURANGA
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center space-x-1 lg:space-x-3 text-sm font-medium" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 rounded-md transition-all relative ${
                    isActive
                      ? 'text-amber-400 font-semibold'
                      : 'text-slate-200 hover:text-amber-300 hover:bg-slate-800/40'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                  {isActive && <span className="absolute bottom-0 left-3 right-3 h-[2.5px] bg-amber-400 rounded-full animate-fade-in" />}
                </button>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center">
            <button
              onClick={onOpenApplyModal}
              className="bg-amber-500 hover:bg-amber-400 text-[#031428] font-bold text-sm px-5 py-2.5 rounded-lg shadow-md transition-all flex items-center gap-2 transform active:scale-95"
            >
              <span>Admission Enquiry</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={onOpenApplyModal}
              className="bg-amber-500 text-[#031428] font-bold text-xs px-3 py-1.5 rounded-md flex items-center gap-1"
            >
              Enquire
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-200 hover:text-white rounded-md bg-slate-800/60"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-[#031428] border-b border-slate-800 text-slate-200 px-4 pt-3 pb-6 space-y-2 animate-fade-in">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-base font-medium flex items-center justify-between ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-400 border-l-4 border-amber-400'
                    : 'hover:bg-slate-800/60 text-slate-300'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span>{item.label}</span>
                {isActive && <div className="w-2 h-2 rounded-full bg-amber-400" />}
              </button>
            );
          })}
          <div className="pt-4 border-t border-slate-800/80">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenApplyModal();
              }}
              className="w-full bg-amber-500 hover:bg-amber-400 text-[#031428] font-bold py-3 rounded-lg flex items-center justify-center gap-2 shadow-md"
            >
              <span>Start Admission Enquiry</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

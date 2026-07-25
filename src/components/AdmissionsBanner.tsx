import React from 'react';
import { ClipboardCheck, ArrowRight } from 'lucide-react';

interface AdmissionsBannerProps {
  onOpenApplyModal: () => void;
}

export const AdmissionsBanner: React.FC<AdmissionsBannerProps> = ({ onOpenApplyModal }) => {
  return (
    <section className="bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 px-4 sm:px-6 lg:px-8 py-7 sm:rounded-xl max-w-7xl mx-auto font-sans shadow-md">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          <div className="hidden sm:flex w-14 h-14 bg-white/90 rounded-xl items-center justify-center shadow-inner shrink-0 border border-amber-300">
            <ClipboardCheck className="w-8 h-8 text-amber-600" />
          </div>
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-800/80 block mb-0.5">
              ADMISSION INFORMATION
            </span>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-slate-950 tracking-tight">
              Confirm Current Availability With The College
            </h3>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-right shrink-0">
          <p className="text-xs sm:text-sm font-medium text-slate-900 max-w-xs">
            Public profiles list classes VI–XII. Dates, fees and subjects may change by session.
          </p>
          <button
            onClick={onOpenApplyModal}
            className="bg-[#081B33] hover:bg-[#031428] text-white font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all transform active:scale-95 group"
          >
            <span>Start Enquiry</span>
            <ArrowRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { X, BookOpen, ExternalLink, AlertCircle } from 'lucide-react';
import { SCHOOL_PROFILE } from '../data/schoolData';

interface ProspectusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProspectusModal: React.FC<ProspectusModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-fade-in font-sans" role="dialog" aria-modal="true" aria-labelledby="information-summary-title">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500/10 text-amber-600 rounded-xl flex items-center justify-center"><BookOpen className="w-6 h-6" /></div>
            <div>
              <h3 id="information-summary-title" className="font-serif text-lg font-bold text-slate-900">College Information Summary</h3>
              <p className="text-xs text-slate-500">{SCHOOL_PROFILE.shortName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700" aria-label="Close information summary"><X className="w-5 h-5" /></button>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-xs text-slate-600 space-y-2">
          <p className="font-semibold text-slate-800">Verified public-profile details:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Established: {SCHOOL_PROFILE.established}</li>
            <li>Classes listed: {SCHOOL_PROFILE.classes}</li>
            <li>Type: {SCHOOL_PROFILE.type}</li>
            <li>UDISE code: {SCHOOL_PROFILE.udise}</li>
            <li>Location: {SCHOOL_PROFILE.location}</li>
          </ul>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-2 text-xs text-amber-950">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>No official prospectus file was provided. Fees, subject combinations, admission dates, staff details and facilities must be confirmed directly with the college.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a href={SCHOOL_PROFILE.publicProfiles.schoolsOrg} target="_blank" rel="noreferrer" className="bg-[#081B33] hover:bg-slate-900 text-white font-bold text-xs px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-md">
            Schools.org.in <ExternalLink className="w-4 h-4 text-amber-400" />
          </a>
          <a href={SCHOOL_PROFILE.facebook} target="_blank" rel="noreferrer" className="border border-slate-300 hover:border-amber-400 text-slate-800 font-bold text-xs px-5 py-2.5 rounded-lg flex items-center justify-center gap-2">
            Facebook Page <ExternalLink className="w-4 h-4 text-amber-600" />
          </a>
        </div>
      </div>
    </div>
  );
};

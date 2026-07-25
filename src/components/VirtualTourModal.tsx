import React from 'react';
import { X, Play, Compass, BookOpen, FlaskConical, Activity, Users } from 'lucide-react';
import { IMAGES, SCHOOL_PROFILE } from '../data/schoolData';

interface VirtualTourModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VirtualTourModal: React.FC<VirtualTourModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 animate-fade-in font-sans" role="dialog" aria-modal="true" aria-labelledby="visual-journey-title">
      <div className="bg-slate-900 text-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-800 flex flex-col max-h-[90vh]">
        <div className="p-4 bg-slate-950 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-400" />
            <h3 id="visual-journey-title" className="font-serif font-bold text-base text-white">Scroll Animation Visual Journey</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg" aria-label="Close visual journey"><X className="w-5 h-5" /></button>
        </div>

        <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden group">
          <img src={IMAGES.heroMain} alt="Representative learning environment" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="w-16 h-16 bg-amber-500/90 text-slate-950 rounded-full flex items-center justify-center shadow-2xl"><Play className="w-8 h-8 fill-current ml-1" /></div>
            <div>
              <h4 className="font-serif text-xl font-bold text-white">Where Curiosity Becomes Innovation</h4>
              <p className="text-xs text-slate-300 max-w-md mt-1">The background animation is a symbolic learning journey created for the website. It is not documentary footage of {SCHOOL_PROFILE.shortName}.</p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {[
            { name: 'Foundation Learning', icon: BookOpen },
            { name: 'Scientific Curiosity', icon: FlaskConical },
            { name: 'Participation & Growth', icon: Activity },
            { name: 'Community Development', icon: Users },
          ].map((item) => (
            <div key={item.name} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex items-center gap-2">
              <item.icon className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-slate-300 font-medium">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

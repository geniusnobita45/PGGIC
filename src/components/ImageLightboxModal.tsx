import React from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface ImageLightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  imageSrc: string;
  onPrev?: () => void;
  onNext?: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  isOpen,
  onClose,
  title,
  imageSrc,
  onPrev,
  onNext,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 animate-fade-in font-sans">
      <div className="relative max-w-5xl w-full flex flex-col items-center">
        
        {/* Top Controls */}
        <div className="w-full flex items-center justify-between text-white pb-3">
          <h4 className="font-serif text-lg font-bold text-amber-400">{title}</h4>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-white bg-slate-900/80 rounded-full">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Image Container with Nav Arrows */}
        <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center border border-slate-800">
          <img src={imageSrc} alt={title} className="w-full h-full object-contain" />

          {onPrev && (
            <button
              onClick={onPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-slate-900/70 text-white hover:bg-amber-500 hover:text-slate-950 rounded-full flex items-center justify-center transition-colors shadow-lg"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {onNext && (
            <button
              onClick={onNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-slate-900/70 text-white hover:bg-amber-500 hover:text-slate-950 rounded-full flex items-center justify-center transition-colors shadow-lg"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

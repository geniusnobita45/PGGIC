import React, { useState } from 'react';
import { IMAGES, GALLERY_ITEMS, SCHOOL_PROFILE } from '../data/schoolData';
import { AdmissionsBanner } from '../components/AdmissionsBanner';
import { ArrowRight, BookOpen, FlaskConical, Laptop, Activity, Users, ShieldCheck, Camera, MapPin } from 'lucide-react';

interface FacilitiesGalleryPageProps {
  setActiveTab: (tabId: string) => void;
  onOpenApplyModal: () => void;
  onSelectImage: (title: string, src: string) => void;
}

export const FacilitiesGalleryPage: React.FC<FacilitiesGalleryPageProps> = ({
  setActiveTab,
  onOpenApplyModal,
  onSelectImage,
}) => {
  const [activeFilter, setActiveFilter] = useState('All');
  const filteredItems = activeFilter === 'All' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((item) => item.category === activeFilter);

  return (
    <div className="space-y-0 font-sans text-slate-800">
      <section className="relative bg-[#081B33] text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[420px] flex items-center">
        <div className="absolute inset-0 z-0 opacity-20">
          <img src={IMAGES.heroMain} alt="Representative educational campus" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33]/90 to-transparent" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10 w-full space-y-4">
          <div className="text-xs font-bold text-amber-400 tracking-wider flex items-center gap-2">
            <span>HOME</span><span>/</span><span>FACILITIES & GALLERY</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white tracking-tight">Facilities & Gallery</h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
            Explore the types of learning spaces that support school education. Exact facilities at {SCHOOL_PROFILE.shortName} must be verified with the college and replaced with official photographs before launch.
          </p>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-center space-y-1">
          <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">FACILITY INFORMATION</span>
          <h2 className="text-3xl font-serif font-bold text-slate-900">Confirm What Is Available On Campus</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { title: 'Classrooms', desc: 'Ask about classroom capacity, furniture, ventilation and teaching resources.', image: IMAGES.smartClassroom, icon: Users },
            { title: 'Science Resources', desc: 'Confirm current practical-learning resources for the relevant classes and subjects.', image: IMAGES.scienceLab, icon: FlaskConical },
            { title: 'Digital Resources', desc: 'Ask whether computer or digital-learning facilities are currently available.', image: IMAGES.computerLab, icon: Laptop },
            { title: 'Reading Resources', desc: 'Confirm library, textbook and reference-material availability for students.', image: IMAGES.library, icon: BookOpen },
            { title: 'Sports Space', desc: 'Ask about available games, physical-education activities and play areas.', image: IMAGES.sportsGround, icon: Activity },
            { title: 'Student Activities', desc: 'Confirm cultural, speaking, creative and group activities for the current session.', image: IMAGES.culturalEvent, icon: Camera },
            { title: 'Safety & Support', desc: 'Ask the college about supervision, first aid, drinking water and campus safety arrangements.', image: IMAGES.medicalRoom, icon: ShieldCheck },
            { title: 'Campus Access', desc: `Visit the college at ${SCHOOL_PROFILE.locality} to inspect facilities directly.`, image: IMAGES.campusAerial, icon: MapPin },
          ].map((facility) => (
            <div key={facility.title} className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0">
                    <facility.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-sm text-slate-900">{facility.title}</h3>
                </div>
                <div className="h-36 overflow-hidden">
                  <img src={facility.image} alt={`Representative ${facility.title}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-4"><p className="text-xs text-slate-600 leading-relaxed">{facility.desc}</p></div>
              </div>
              <div className="p-4 pt-0">
                <button onClick={onOpenApplyModal} className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1">
                  <span>Ask The College</span><ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 leading-relaxed">
          The supplied sources do not provide a verified, complete facility inventory. This section is written as a confirmation guide rather than as a list of guaranteed amenities.
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/60 border-t border-slate-200">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-1">
            <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">DESIGN GALLERY</span>
            <h2 className="text-3xl font-serif font-bold text-slate-900">Replace With Approved College Photographs</h2>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {['All', 'Campus', 'Academics', 'Events', 'Sports', 'Achievements'].map((category) => {
              const isSelected = activeFilter === category;
              return (
                <button
                  key={category}
                  onClick={() => setActiveFilter(category)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${isSelected ? 'bg-[#081B33] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'}`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {filteredItems.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => onSelectImage(item.title, item.image)}
                className="group relative h-48 rounded-xl overflow-hidden border border-slate-200 shadow-sm cursor-pointer text-left"
              >
                <img src={item.image} alt={`Representative ${item.title}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <span className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                  <span className="text-xs font-bold text-white">{item.title}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="text-center pt-4">
            <button onClick={() => setActiveTab('contact')} className="bg-white border border-slate-300 hover:border-amber-400 text-slate-800 font-bold text-xs px-6 py-2.5 rounded-lg flex items-center gap-2 mx-auto shadow-sm">
              <span>Share Official Photos For Replacement</span><ArrowRight className="w-3.5 h-3.5 text-amber-500" />
            </button>
          </div>
        </div>
      </section>

      <AdmissionsBanner onOpenApplyModal={onOpenApplyModal} />
    </div>
  );
};

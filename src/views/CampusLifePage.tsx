import React from 'react';
import { IMAGES, SCHOOL_PROFILE } from '../data/schoolData';
import { StatsBar } from '../components/StatsBar';
import { AdmissionsBanner } from '../components/AdmissionsBanner';
import {
  ArrowRight,
  Play,
  BookOpen,
  Users,
  Palette,
  Trophy,
  Sparkles,
  MessageCircle,
  HeartHandshake,
  Activity,
} from 'lucide-react';

interface CampusLifePageProps {
  setActiveTab: (tabId: string) => void;
  onOpenApplyModal: () => void;
  onSelectImage: (title: string, src: string) => void;
}

export const CampusLifePage: React.FC<CampusLifePageProps> = ({
  setActiveTab,
  onOpenApplyModal,
  onSelectImage,
}) => {
  return (
    <div className="space-y-0 font-sans text-slate-800">
      <section className="relative bg-[#081B33] text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[480px] flex items-center">
        <div className="absolute inset-0 z-0 opacity-25">
          <img src={IMAGES.heroStudents} alt="Representative student life" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33]/90 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 text-left">
            <span className="text-amber-400 font-extrabold text-xs tracking-widest uppercase bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-400/30 inline-block">
              STUDENT LIFE AT PGGIC NAURANGA
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-tight">
              Learn. Participate. <br />
              Grow. Together.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              Student life can extend learning through discussion, cultural participation, teamwork, physical activity and responsibility within the college community.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => document.getElementById('life-grid')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2"
              >
                <span>Explore Student Development</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveTab('gallery')}
                className="border border-slate-400 hover:border-amber-400 text-slate-200 hover:text-amber-400 font-semibold text-sm px-6 py-2.5 rounded-lg flex items-center gap-2 bg-slate-900/40"
              >
                <span>View Gallery</span>
                <Play className="w-4 h-4 fill-current text-amber-400" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="-mt-12 relative z-20 px-4 sm:px-6 lg:px-8">
        <StatsBar variant="light" />
      </div>

      <section id="life-grid" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-4">
            <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">BEYOND THE LESSON</span>
            <h2 className="text-3xl font-serif font-bold text-slate-900 leading-tight">Experiences That Support Learning</h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              The college’s public Facebook presence shows school celebrations and student participation. Specific annual activities should be confirmed with the college.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Physical Activity', desc: 'Fitness, teamwork and participation.', image: IMAGES.sportsGround, icon: Activity },
              { title: 'Reading', desc: 'Independent study and wider knowledge.', image: IMAGES.library, icon: BookOpen },
              { title: 'Collaborative Learning', desc: 'Discussion, cooperation and peer support.', image: IMAGES.studentsStudying, icon: Users },
              { title: 'Cultural Expression', desc: 'Confidence, creativity and celebration.', image: IMAGES.culturalEvent, icon: Palette },
              { title: 'Communication', desc: 'Speaking, listening and thoughtful expression.', image: IMAGES.debateComp, icon: MessageCircle },
              { title: 'Recognition', desc: 'Appreciating effort and improvement.', image: IMAGES.trophyWin, icon: Trophy },
              { title: 'Curiosity', desc: 'Observation, questions and exploration.', image: IMAGES.scienceLab, icon: Sparkles },
              { title: 'Community', desc: 'Respect, responsibility and belonging.', image: IMAGES.heroStudents, icon: HeartHandshake },
            ].map((card) => (
              <div key={card.title} className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:border-amber-400 hover:shadow-md transition-all group flex flex-col justify-between">
                <div className="h-28 overflow-hidden relative">
                  <img src={card.image} alt={`Representative ${card.title}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                </div>
                <div className="p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-900">
                    <div className="w-6 h-6 rounded-md bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                      <card.icon className="w-3.5 h-3.5" />
                    </div>
                    <h4 className="font-serif font-bold text-xs">{card.title}</h4>
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium">{card.desc}</p>
                </div>
                <div className="px-3 pb-3 pt-1 flex justify-end">
                  <ArrowRight className="w-3.5 h-3.5 text-amber-500 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-slate-100/60 border-y border-slate-200">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">VISUAL GALLERY</span>
              <h3 className="text-2xl font-serif font-bold text-slate-900">Representative Student Experiences</h3>
            </div>
            <button onClick={() => setActiveTab('gallery')} className="text-xs font-bold text-slate-800 hover:text-amber-600 flex items-center gap-1">
              <span>View Full Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { title: 'Sports', image: IMAGES.sportsGround },
              { title: 'Reading', image: IMAGES.library },
              { title: 'Cultural Activity', image: IMAGES.culturalEvent },
              { title: 'Science Learning', image: IMAGES.scienceLab },
              { title: 'Team Activity', image: IMAGES.sportsDay },
              { title: 'Strategy Game', image: IMAGES.chessPlayer },
              { title: 'Fitness', image: IMAGES.runningTrack },
            ].map((photo) => (
              <button
                type="button"
                key={photo.title}
                onClick={() => onSelectImage(photo.title, photo.image)}
                className="h-32 rounded-xl overflow-hidden border border-slate-200 hover:border-amber-400 group"
              >
                <img src={photo.image} alt={`Representative ${photo.title}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500">
            These images are design placeholders, not official photographs of {SCHOOL_PROFILE.shortName}.
          </p>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#031428] text-white">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-left space-y-1">
            <span className="text-amber-400 font-extrabold text-xs tracking-widest uppercase">STUDENT DEVELOPMENT</span>
            <h2 className="text-3xl font-serif font-bold text-white">Balanced Growth Through Learning And Participation</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Academic Responsibility', desc: 'Regular attendance, preparation and consistent effort.', icon: BookOpen },
              { title: 'Respectful Community', desc: 'Cooperation with teachers, classmates and families.', icon: HeartHandshake },
              { title: 'Healthy Participation', desc: 'Taking part in appropriate physical and group activities.', icon: Activity },
              { title: 'Creative Expression', desc: 'Building confidence through communication and cultural participation.', icon: Palette },
            ].map((item) => (
              <div key={item.title} className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-3">
                <item.icon className="w-6 h-6 text-amber-400" />
                <h4 className="font-serif font-bold text-sm text-white">{item.title}</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-400">Current clubs, events and activity schedules should be confirmed directly with the college.</p>
        </div>
      </section>

      <AdmissionsBanner onOpenApplyModal={onOpenApplyModal} />
    </div>
  );
};

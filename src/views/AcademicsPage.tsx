import React from 'react';
import { IMAGES, SCHOOL_PROFILE, STREAMS } from '../data/schoolData';
import { StatsBar } from '../components/StatsBar';
import { AdmissionsBanner } from '../components/AdmissionsBanner';
import {
  ArrowRight,
  Atom,
  Building2,
  BookOpenCheck,
  Laptop,
  Brain,
  Sparkles,
  Target,
  Compass,
  UserCheck,
  BookOpen,
} from 'lucide-react';

interface AcademicsPageProps {
  setActiveTab: (tabId: string) => void;
  onOpenApplyModal: () => void;
}

const streamIconMap: Record<string, React.FC<{ className?: string }>> = {
  Atom,
  Building2,
  BookOpenCheck,
  Laptop,
};

export const AcademicsPage: React.FC<AcademicsPageProps> = ({ setActiveTab, onOpenApplyModal }) => {
  return (
    <div className="space-y-0 font-sans text-slate-800">
      <section className="relative bg-[#081B33] text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[480px] flex items-center">
        <div className="absolute inset-0 z-0 opacity-25">
          <img src={IMAGES.smartClassroom} alt="Representative classroom setting" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33]/90 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 text-left">
            <span className="text-amber-400 font-extrabold text-xs tracking-widest uppercase bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-400/30 inline-block">
              CLASSES {SCHOOL_PROFILE.classes}
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight">Academics</h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              A clear learning journey from middle school to senior secondary, built around subject understanding, regular practice and responsible study habits.
            </p>
            <div className="pt-2">
              <button
                onClick={() => document.getElementById('programs-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all"
              >
                <span>Explore The Learning Stages</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="programs-section" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-left space-y-1">
          <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">ACADEMIC STAGES</span>
          <h2 className="text-3xl font-serif font-bold text-slate-900">Learning From Class VI To XII</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STREAMS.map((stream) => {
            const Icon = streamIconMap[stream.icon] || BookOpen;
            return (
              <div key={stream.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif font-bold text-lg text-slate-900">{stream.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{stream.subjects}</p>
                </div>
                <button onClick={onOpenApplyModal} className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 pt-2">
                  <span>Confirm Current Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/70 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="space-y-1">
            <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">LEARNING APPROACH</span>
            <h2 className="text-3xl font-serif font-bold text-slate-900">Strong Foundations For Continued Progress</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { title: 'Concept Clarity', desc: 'Understanding key ideas before moving to advanced topics.', icon: Brain },
              { title: 'Practice & Revision', desc: 'Regular written work, revision and feedback to strengthen learning.', icon: Sparkles },
              { title: 'Problem Solving', desc: 'Applying knowledge through questions, examples and structured thinking.', icon: Target },
              { title: 'Communication', desc: 'Developing expression, listening and participation across subjects.', icon: Compass },
              { title: 'Guided Progress', desc: 'Encouraging students to reflect on effort and improve consistently.', icon: UserCheck },
            ].map((item) => (
              <div key={item.title} className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-sm space-y-2 text-left hover:border-amber-400 transition-colors">
                <item.icon className="w-6 h-6 text-amber-500" />
                <h4 className="font-serif font-bold text-sm text-slate-900">{item.title}</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="space-y-1">
          <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">LEARNING ENVIRONMENT</span>
          <h2 className="text-3xl font-serif font-bold text-slate-900">From Classroom Understanding To Independent Study</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: 'Classroom Learning', desc: 'Teacher-guided lessons, discussion and written practice across the listed class range.', image: IMAGES.smartClassroom },
            { title: 'Science Understanding', desc: 'Observation, explanation and activity-based learning where resources are available.', image: IMAGES.scienceLab },
            { title: 'Reading & Reference', desc: 'Using textbooks and reference material to deepen comprehension and revision.', image: IMAGES.library },
            { title: 'Physical Development', desc: 'Participation in games and physical activity as part of balanced student life.', image: IMAGES.sportsGround },
            { title: 'Assessment Preparation', desc: 'Regular revision, practice and examination readiness appropriate to each class.', image: IMAGES.studentsStudying },
            { title: 'Achievement Through Effort', desc: 'Recognising progress, discipline and consistent academic participation.', image: IMAGES.trophyWin },
          ].map((card) => (
            <div key={card.title} className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-3">
              <div className="h-44 overflow-hidden">
                <img src={card.image} alt={`Representative image for ${card.title}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-5 space-y-2">
                <h3 className="font-serif font-bold text-base text-slate-900">{card.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-slate-500">
          Subject combinations, laboratory availability and session-specific academic arrangements should be confirmed directly with the college.
        </p>
      </section>

      <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <StatsBar variant="dark" />
      </div>

      <AdmissionsBanner onOpenApplyModal={onOpenApplyModal} />

      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <button
          onClick={() => setActiveTab('contact')}
          className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 hover:text-amber-800"
        >
          View public information sources and location <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};

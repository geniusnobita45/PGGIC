import React from 'react';
import { IMAGES, CORE_VALUES, JOURNEY_TIMELINE, SCHOOL_PROFILE } from '../data/schoolData';
import { StatsBar } from '../components/StatsBar';
import {
  ArrowRight,
  Target,
  Eye,
  ShieldCheck,
  Award,
  Users,
  Lightbulb,
  HeartHandshake,
  CheckCircle2,
  MapPin,
  School,
  CalendarDays,
  BookOpenCheck,
} from 'lucide-react';

interface AboutUsPageProps {
  setActiveTab: (tabId: string) => void;
  onOpenApplyModal: () => void;
}

const valueIconMap: Record<string, React.FC<{ className?: string }>> = {
  ShieldCheck,
  Award,
  Users,
  Lightbulb,
  HeartHandshake,
  CheckCircle2,
};

export const AboutUsPage: React.FC<AboutUsPageProps> = ({ setActiveTab, onOpenApplyModal }) => {
  return (
    <div className="space-y-0 font-sans text-slate-800">
      <section className="relative bg-[#081B33] text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[480px] flex items-center">
        <div className="absolute inset-0 z-0 opacity-20">
          <img src={IMAGES.heroMain} alt="Representative college learning environment" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33] to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5 text-left">
            <span className="text-amber-400 font-extrabold text-xs tracking-widest uppercase bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-400/30 inline-block">
              ESTABLISHED {SCHOOL_PROFILE.established} · UDISE {SCHOOL_PROFILE.udise}
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight">
              About PGGIC <span className="text-amber-400">Nauranga</span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-lg">
              {SCHOOL_PROFILE.name} is listed as a co-educational day school serving classes {SCHOOL_PROFILE.classes} in Nauranga, Kanpur Nagar.
            </p>

            <div className="pt-2">
              <button
                onClick={() => document.getElementById('our-story')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all"
              >
                <span>Explore The Profile</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border-2 border-amber-400/30 shadow-2xl">
              <img src={IMAGES.heroStudents} alt="Representative students learning together" className="w-full h-[320px] object-cover" />
            </div>
          </div>
        </div>
      </section>

      <div className="-mt-12 relative z-20 px-4 sm:px-6 lg:px-8">
        <StatsBar variant="light" />
      </div>

      <section id="our-story" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">COLLEGE PROFILE</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight leading-tight">
              Serving Learners In Nauranga Since 2013
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Public school directories identify the institution in Nauranga, Bhitergaon block, Kanpur Nagar district. The listed class range is VI–XII, supporting students from middle school through senior secondary education.
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              This website intentionally avoids publishing unverified claims about fees, staff names, examination results, facilities or subject combinations. Those details should be confirmed with the college for the relevant academic session.
            </p>
            <button
              onClick={() => setActiveTab('contact')}
              className="bg-[#081B33] hover:bg-slate-900 text-white font-bold text-xs px-6 py-3 rounded-lg flex items-center gap-2 shadow-md transition-all"
            >
              <span>View Location & Sources</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200 h-full">
              <img src={IMAGES.heroStudents} alt="Representative collaborative learning" className="w-full h-full object-cover min-h-[260px]" />
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200 h-40">
                <img src={IMAGES.campusAerial} alt="Representative campus view" className="w-full h-full object-cover" />
              </div>
              <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200 h-40">
                <img src={IMAGES.studentsStudying} alt="Representative classroom learning" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-8 flex items-start gap-5 hover:border-amber-300 transition-colors shadow-sm">
            <div className="w-14 h-14 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0">
              <Target className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif font-bold text-xl text-slate-900">Educational Purpose</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                To support consistent academic learning, disciplined study habits and responsible participation across classes VI–XII.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-8 flex items-start gap-5 hover:border-amber-300 transition-colors shadow-sm">
            <div className="w-14 h-14 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0">
              <Eye className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif font-bold text-xl text-slate-900">Student Development</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                To encourage curiosity, communication, cooperation and preparation for further education and community life.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 shadow-md">
            <img src={IMAGES.facultyGroup} alt="Representative teaching and learning environment" className="w-full h-72 object-cover" />
          </div>

          <div className="lg:col-span-7 space-y-5">
            <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">VERIFIED IDENTITY</span>
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              The Facts Used Across This Website
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
              {[
                { icon: CalendarDays, label: `Established ${SCHOOL_PROFILE.established}` },
                { icon: BookOpenCheck, label: `Classes ${SCHOOL_PROFILE.classes}` },
                { icon: School, label: SCHOOL_PROFILE.type },
                { icon: MapPin, label: SCHOOL_PROFILE.location },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3 p-3 bg-white border border-slate-200 rounded-xl">
                  <item.icon className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Principal, faculty and management names were not consistently verified in the supplied public sources, so they have not been invented or displayed.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-serif font-bold text-slate-900">Values For Learning</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CORE_VALUES.map((value) => {
            const Icon = valueIconMap[value.icon] || ShieldCheck;
            return (
              <div key={value.title} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-amber-400 transition-colors flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif font-bold text-base text-slate-900">{value.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{value.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-center">
          <h2 className="text-3xl font-serif font-bold text-slate-900">Academic Journey</h2>
        </div>
        <div className="relative">
          <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-amber-200 -translate-y-1/2 z-0" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-6 relative z-10">
            {JOURNEY_TIMELINE.map((item) => (
              <div key={`${item.year}-${item.text}`} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-center space-y-2 hover:border-amber-400 transition-colors">
                <div className="w-12 h-12 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center mx-auto font-serif font-bold text-xs">
                  {item.year}
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-[#031428] text-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-amber-400 font-extrabold text-xs tracking-widest uppercase">NEED SESSION-SPECIFIC DETAILS?</span>
            <h3 className="text-2xl font-serif font-bold">Confirm Information Directly With The College</h3>
            <p className="text-xs text-slate-300">Fees, subjects, admission dates and facilities can change from one session to another.</p>
          </div>
          <button onClick={onOpenApplyModal} className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-6 py-3 rounded-lg shadow-md flex items-center gap-2">
            <span>Start An Enquiry</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};

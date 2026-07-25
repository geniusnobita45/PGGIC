import React from 'react';
import {
  ArrowRight,
  Atom,
  BadgeCheck,
  BookOpen,
  BookOpenCheck,
  Building2,
  CalendarDays,
  Globe,
  Laptop,
  Lightbulb,
  MapPin,
  Play,
  School,
  UserCheck,
} from 'lucide-react';
import { AdmissionsBanner } from '../components/AdmissionsBanner';
import { ScrollFrameScene } from '../components/ScrollFrameScene';
import { StatsBar } from '../components/StatsBar';
import { IMAGES, SCHOOL_PROFILE, STREAMS } from '../data/schoolData';

interface HomePageProps {
  setActiveTab: (tabId: string) => void;
  onOpenApplyModal: () => void;
  onOpenVirtualTour: () => void;
  onSelectImage: (title: string, src: string) => void;
}

const pillars = [
  { label: 'Academic Foundations', icon: BookOpen },
  { label: 'Discipline & Values', icon: UserCheck },
  { label: 'Curiosity & Growth', icon: Lightbulb },
  { label: 'Community Learning', icon: Globe },
];

const streamIconMap: Record<string, React.FC<{ className?: string }>> = {
  Atom,
  Building2,
  BookOpenCheck,
  Laptop,
};

export const HomePage: React.FC<HomePageProps> = ({
  setActiveTab,
  onOpenApplyModal,
  onOpenVirtualTour,
  onSelectImage,
}) => {
  return (
    <div className="space-y-0 font-sans">
      <ScrollFrameScene>
        <article className="scroll-story__chapter scroll-story__chapter--left" data-frame-range="0-59">
          <div className="scroll-story__content max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-6 text-left">
              <span className="text-amber-300 font-extrabold text-xs tracking-[0.22em] uppercase bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-300/30 inline-block backdrop-blur-sm">
                ESTABLISHED {SCHOOL_PROFILE.established} · NAURANGA, KANPUR NAGAR
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-[1.12] text-balance">
                Learning Rooted In <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500">
                  Knowledge And Values
                </span>
              </h1>

              <p className="text-slate-100 text-sm sm:text-base leading-relaxed max-w-xl drop-shadow-sm">
                {SCHOOL_PROFILE.name} is a co-educational day school in Nauranga serving classes {SCHOOL_PROFILE.classes}, with a focus on steady learning, discipline and student development.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => setActiveTab('about')}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  <span>Discover The College</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={onOpenVirtualTour}
                  className="border-2 border-white/60 hover:border-amber-400 text-white hover:text-amber-300 font-semibold text-sm px-6 py-2.5 rounded-lg flex items-center gap-2.5 transition-all bg-slate-950/30 backdrop-blur-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  <span>View Visual Journey</span>
                  <Play className="w-4 h-4 fill-current text-amber-400" />
                </button>
              </div>
            </div>
          </div>
        </article>

        <article className="scroll-story__chapter scroll-story__chapter--right" data-frame-range="60-119">
          <div className="scroll-story__content max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex items-center justify-end">
            <div className="max-w-xl space-y-6 text-left">
              <span className="text-amber-300 font-extrabold text-xs tracking-widest uppercase">
                ABOUT PGGIC NAURANGA
              </span>

              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight leading-tight text-balance">
                Supporting Learners From Middle To Senior Secondary
              </h2>

              <p className="text-slate-100 text-sm leading-relaxed drop-shadow-sm">
                Public school records list the college in Nauranga, Bhitergaon block, with classes VI–XII and UDISE code {SCHOOL_PROFILE.udise}. The website presents this verified profile through a modern, accessible experience.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                {pillars.map((item) => (
                  <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-[#031428]/50 border border-white/15 backdrop-blur-md shadow-lg">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/15 text-amber-300 flex items-center justify-center shrink-0">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-white">{item.label}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setActiveTab('about')}
                className="bg-[#081B33]/85 hover:bg-slate-950 text-white font-bold text-xs px-6 py-3 rounded-lg flex items-center gap-2 shadow-md transition-all border border-white/15 backdrop-blur-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <span>Read The College Profile</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </button>
            </div>
          </div>
        </article>

        <article className="scroll-story__chapter scroll-story__chapter--wide" data-frame-range="120-239">
          <div className="scroll-story__content max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-7">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 max-w-5xl">
              <div>
                <span className="text-amber-300 font-extrabold text-xs tracking-widest uppercase">
                  ACADEMIC JOURNEY
                </span>
                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-1 text-balance">
                  Learning Across Classes VI–XII
                </h2>
              </div>
              <button
                onClick={() => setActiveTab('academics')}
                className="text-xs font-bold text-white hover:text-amber-300 flex items-center gap-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <span>Explore Academics</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
              {STREAMS.map((stream) => {
                const Icon = streamIconMap[stream.icon] || BookOpen;
                return (
                  <div
                    key={stream.id}
                    className="rounded-xl p-4 sm:p-5 border border-white/15 bg-[#031428]/62 backdrop-blur-md shadow-xl space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-300 flex items-center justify-center border border-amber-300/15">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-serif font-bold text-base text-white">{stream.title}</h3>
                      <p className="text-xs text-slate-200 leading-relaxed">{stream.subjects}</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('academics')}
                      className="text-xs font-bold text-amber-300 hover:text-amber-200 flex items-center gap-1 pt-1 self-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </article>

        <article className="scroll-story__chapter scroll-story__chapter--left" data-frame-range="240-299">
          <div className="scroll-story__content max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-amber-300 font-extrabold text-xs tracking-widest uppercase">
                STUDENT LIFE
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white leading-tight">
                Learn. Participate. <br />
                Grow. Together.
              </h2>
              <p className="text-sm text-slate-100 leading-relaxed max-w-lg drop-shadow-sm">
                Classroom learning is strengthened by communication, cultural participation, physical activity and shared responsibility within the college community.
              </p>
              <button
                onClick={() => setActiveTab('campus-life')}
                className="border border-white/40 hover:border-amber-400 text-white hover:text-amber-300 text-xs font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 transition-all bg-slate-950/35 backdrop-blur-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <span>Explore Student Life</span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </button>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 self-end">
              {[
                { title: 'Study', image: IMAGES.studentsStudying },
                { title: 'Reading', image: IMAGES.library },
                { title: 'Science', image: IMAGES.scienceLab },
                { title: 'Activities', image: IMAGES.culturalEvent },
              ].map((item) => (
                <button
                  type="button"
                  key={item.title}
                  onClick={() => setActiveTab('campus-life')}
                  className="relative h-32 sm:h-44 rounded-xl overflow-hidden group border border-white/20 shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  aria-label={`Explore ${item.title}`}
                >
                  <img src={item.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                  <span className="absolute bottom-3 left-3 right-3 text-center text-sm font-serif font-bold text-white tracking-wide">
                    {item.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </article>
      </ScrollFrameScene>

      <div className="-mt-12 relative z-20 px-4 sm:px-6 lg:px-8 pointer-events-none">
        <div className="pointer-events-auto">
          <StatsBar variant="light" />
        </div>
      </div>

      <AdmissionsBanner onOpenApplyModal={onOpenApplyModal} />

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">
                VISUAL GALLERY
              </span>
              <h3 className="text-2xl font-serif font-bold text-slate-900">
                Learning, Participation And Growth
              </h3>
            </div>
            <button
              onClick={() => setActiveTab('gallery')}
              className="text-xs font-bold text-slate-700 hover:text-amber-600 flex items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            >
              <span>View Gallery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { title: 'Learning Environment', image: IMAGES.campusAerial },
              { title: 'Sports and Fitness', image: IMAGES.sportsDay },
              { title: 'Student Achievement', image: IMAGES.trophyWin },
              { title: 'Cultural Participation', image: IMAGES.culturalEvent },
            ].map((image) => (
              <button
                type="button"
                key={image.title}
                onClick={() => onSelectImage(image.title, image.image)}
                className="h-36 rounded-xl overflow-hidden border border-slate-200 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                aria-label={`Open ${image.title}`}
              >
                <img src={image.image} alt={image.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500">
            Representative education imagery is currently used. Replace it with approved PGGIC photographs before the public launch.
          </p>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">
              VERIFIED PROFILE
            </span>
            <h3 className="text-2xl font-serif font-bold text-slate-900">
              College At A Glance
            </h3>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <BadgeCheck className="w-8 h-8 text-amber-500" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              The core identity shown on this website is drawn from public school-directory listings and the college’s public social profile.
            </p>

            <div className="space-y-3 pt-2 border-t border-slate-200/80 text-xs text-slate-700">
              <div className="flex items-start gap-3">
                <CalendarDays className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Established in {SCHOOL_PROFILE.established}</span>
              </div>
              <div className="flex items-start gap-3">
                <School className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{SCHOOL_PROFILE.type}, classes {SCHOOL_PROFILE.classes}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{SCHOOL_PROFILE.location}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

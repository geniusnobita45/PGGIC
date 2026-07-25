import React, { useState } from 'react';
import { IMAGES, FAQS, SCHOOL_PROFILE, STREAMS } from '../data/schoolData';
import { StatsBar } from '../components/StatsBar';
import { AdmissionsBanner } from '../components/AdmissionsBanner';
import {
  ArrowRight,
  Download,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  ShieldCheck,
  HelpCircle,
  BookOpen,
  MapPin,
  ExternalLink,
} from 'lucide-react';

interface AdmissionsPageProps {
  onOpenApplyModal: () => void;
  onOpenProspectus: () => void;
}

export const AdmissionsPage: React.FC<AdmissionsPageProps> = ({ onOpenApplyModal, onOpenProspectus }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="space-y-0 font-sans text-slate-800">
      <section className="relative bg-[#081B33] text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[480px] flex items-center">
        <div className="absolute inset-0 z-0 opacity-25">
          <img src={IMAGES.heroStudents} alt="Representative students" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33]/90 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 text-left">
            <span className="text-amber-400 font-extrabold text-xs tracking-widest uppercase bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-400/30 inline-block">
              ADMISSION INFORMATION · CLASSES {SCHOOL_PROFILE.classes}
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-tight">
              Begin With A <br />
              <span className="text-amber-400">Verified Enquiry</span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              Public directories list {SCHOOL_PROFILE.name} as a co-educational day school for classes {SCHOOL_PROFILE.classes}. Confirm current dates, seats, subjects, documents and fees directly with the college.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onOpenApplyModal}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all"
              >
                <span>Start Admission Enquiry</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onOpenProspectus}
                className="border border-slate-400 hover:border-amber-400 text-slate-200 hover:text-amber-400 font-semibold text-sm px-6 py-2.5 rounded-lg flex items-center gap-2 bg-slate-900/40"
              >
                <span>View Information Summary</span>
                <Download className="w-4 h-4 text-amber-400" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <AdmissionsBanner onOpenApplyModal={onOpenApplyModal} />

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">BEFORE YOU APPLY</span>
            <h2 className="text-3xl font-serif font-bold text-slate-900">Confirm The Current Academic Session</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Admission rules can change. The college office should be treated as the final source for availability, eligibility, subjects, fees and required documents.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {[
                'Classes VI–XII Listed',
                'Co-Educational Profile',
                'Nauranga Campus',
                'UDISE Verified',
                'Direct Confirmation Required',
              ].map((item) => (
                <div key={item} className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center text-xs font-semibold text-slate-800">
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <StatsBar variant="light" />
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/60 border-y border-slate-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-sm">
            <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">PUBLICLY LISTED ELIGIBILITY RANGE</span>
            <h3 className="font-serif font-bold text-xl text-slate-900">Who Should Enquire?</h3>
            <ul className="space-y-3 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Families seeking admission information for classes VI–XII.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Students moving from another recognised school who may require transfer documentation.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Class XI applicants who need to confirm current subject combinations and eligibility.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Parents who can visit the Nauranga campus for final verification.</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">LEARNING STAGES</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {STREAMS.map((stage) => (
                <div key={stage.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 shadow-sm">
                  <h4 className="font-serif font-bold text-sm text-slate-900">{stage.title}</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{stage.subjects}</p>
                  <button onClick={onOpenApplyModal} className="text-[11px] font-bold text-amber-600 flex items-center gap-1 pt-1">
                    <span>Ask The College</span> <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-center space-y-1">
          <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">SUGGESTED ENQUIRY PROCESS</span>
          <h2 className="text-3xl font-serif font-bold text-slate-900">Simple Steps Before Admission</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 text-center">
          {[
            { step: '1', title: 'Check Class', desc: 'Confirm that the required class is accepting enquiries.' },
            { step: '2', title: 'Visit College', desc: 'Meet the office team at the Nauranga campus.' },
            { step: '3', title: 'Verify Details', desc: 'Confirm subjects, eligibility, fees and dates.' },
            { step: '4', title: 'Prepare Documents', desc: 'Collect the documents requested by the college.' },
            { step: '5', title: 'Complete Process', desc: 'Submit the official form and follow college instructions.' },
          ].map((item) => (
            <div key={item.step} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 relative shadow-sm hover:border-amber-400 transition-colors">
              <div className="w-9 h-9 rounded-full bg-[#081B33] text-amber-400 font-bold text-sm flex items-center justify-center mx-auto">{item.step}</div>
              <h4 className="font-serif font-bold text-xs text-slate-900">{item.title}</h4>
              <p className="text-[10px] text-slate-500 leading-tight">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/60 border-t border-slate-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-amber-600">
              <FileText className="w-5 h-5" />
              <h3 className="font-serif font-bold text-base text-slate-900">Documents To Ask About</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              <li>Previous class marksheet or progress record</li>
              <li>Transfer certificate, where applicable</li>
              <li>Identity and address documents requested by the college</li>
              <li>Recent photographs and the official application form</li>
            </ul>
            <p className="text-[10px] text-slate-500 italic">This is a preparation checklist, not an official document list.</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-amber-600">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="font-serif font-bold text-base text-slate-900">Information Not Published Here</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              The supplied sources did not reliably verify current fees, admission dates, subject combinations, scholarship rules, transport, hostel facilities or seat availability.
            </p>
            <p className="text-xs font-semibold text-slate-800">Please do not make payments based only on this prototype website.</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-amber-600">
              <MapPin className="w-5 h-5" />
              <h3 className="font-serif font-bold text-base text-slate-900">Visit & Verify</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{SCHOOL_PROFILE.location}</p>
            <a
              href={SCHOOL_PROFILE.directions}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 hover:text-amber-800"
            >
              Open map search <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="space-y-1">
          <span className="text-amber-600 font-extrabold text-xs tracking-widest uppercase">FREQUENTLY ASKED QUESTIONS</span>
          <h2 className="text-3xl font-serif font-bold text-slate-900">Verified Answers And Clear Limitations</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            {FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={faq.question} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full text-left p-4 font-serif font-bold text-sm text-slate-900 flex items-center justify-between gap-4 bg-slate-50/50 hover:bg-slate-100/80 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span>{faq.question}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-amber-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                  </button>
                  {isOpen && <div className="p-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 animate-fade-in">{faq.answer}</div>}
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 shadow-md">
            <img src={IMAGES.studentsStudying} alt="Representative students preparing for class" className="w-full h-80 object-cover" />
          </div>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-[#031428] text-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-amber-400 font-extrabold text-xs tracking-widest uppercase">NEED CURRENT DETAILS?</span>
            <h3 className="text-2xl font-serif font-bold text-white">Use The College’s Public Profiles Or Visit The Campus</h3>
            <p className="text-xs text-slate-300">The website enquiry is a front-end prototype and does not replace the official admission process.</p>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={onOpenApplyModal} className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-lg shadow-md flex items-center gap-2">
              <span>Prepare Enquiry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button onClick={onOpenProspectus} className="border border-slate-600 hover:border-amber-400 text-white text-xs font-semibold px-5 py-2.5 rounded-lg flex items-center gap-2">
              <span>Information Summary</span>
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

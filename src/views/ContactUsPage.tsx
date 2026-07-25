import React, { useState } from 'react';
import { IMAGES, SCHOOL_PROFILE } from '../data/schoolData';
import {
  ArrowRight,
  MapPin,
  Facebook,
  CheckCircle2,
  Navigation,
  HelpCircle,
  FileText,
  MessageSquare,
  School,
  GraduationCap,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';

interface ContactUsPageProps {
  setActiveTab: (tabId: string) => void;
  onOpenApplyModal: () => void;
}

export const ContactUsPage: React.FC<ContactUsPageProps> = ({ setActiveTab, onOpenApplyModal }) => {
  const [formPrepared, setFormPrepared] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    queryType: 'Admission Enquiry',
    classApplying: 'Select Class',
    message: '',
  });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setFormPrepared(true);
  };

  return (
    <div className="space-y-0 font-sans text-slate-800">
      <section className="relative bg-[#081B33] text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[420px] flex items-center">
        <div className="absolute inset-0 z-0 opacity-20">
          <img src={IMAGES.heroMain} alt="Representative college campus" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#031428] via-[#081B33]/90 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 w-full space-y-4">
          <div className="text-xs font-bold text-amber-400 tracking-wider flex items-center gap-2">
            <span>HOME</span><span>/</span><span>CONTACT</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white tracking-tight">Visit & Verify</h1>
          <p className="text-amber-400 text-lg font-serif font-bold">Contact information should come directly from the college.</p>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
            The supplied public sources verify the college identity and location but do not consistently provide an official phone number, email address or office hours. Those fields are intentionally not invented here.
          </p>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl font-serif font-bold text-slate-900">Verified College Details</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Use these details to identify the institution, then confirm current information through the public social page or an in-person campus visit.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3 sm:col-span-2">
                <div className="w-10 h-10 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0"><MapPin className="w-5 h-5" /></div>
                <div className="space-y-1">
                  <h4 className="font-bold text-xs text-slate-900">Address</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{SCHOOL_PROFILE.location}</p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0"><School className="w-5 h-5" /></div>
                <div className="space-y-1">
                  <h4 className="font-bold text-xs text-slate-900">UDISE Code</h4>
                  <p className="text-[11px] text-slate-600">{SCHOOL_PROFILE.udise}</p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#081B33] text-amber-400 flex items-center justify-center shrink-0"><GraduationCap className="w-5 h-5" /></div>
                <div className="space-y-1">
                  <h4 className="font-bold text-xs text-slate-900">Public Profile</h4>
                  <p className="text-[11px] text-slate-600">Established {SCHOOL_PROFILE.established} · Classes {SCHOOL_PROFILE.classes} · Co-Ed</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h4 className="font-bold text-xs text-slate-900">Official Social Profile</h4>
              <a
                href={SCHOOL_PROFILE.facebook}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 hover:border-amber-500 hover:bg-amber-50 text-xs font-semibold text-slate-700 transition-colors"
              >
                <Facebook className="w-4 h-4" />
                Open Facebook page
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h3 className="text-2xl font-serif font-bold text-slate-900 mb-1">Prepare An Enquiry</h3>
            <p className="text-xs text-slate-500 mb-6">
              This front-end prototype does not send data. Use it to organise your questions before contacting or visiting the college.
            </p>

            {formPrepared ? (
              <div className="bg-amber-50 border border-amber-200 text-amber-950 p-6 rounded-xl space-y-4">
                <CheckCircle2 className="w-10 h-10 text-amber-600" />
                <h4 className="font-serif font-bold text-lg">Your Enquiry Notes Are Ready</h4>
                <div className="text-xs text-slate-700 space-y-1">
                  <p><strong>Name:</strong> {formData.fullName}</p>
                  <p><strong>Phone:</strong> {formData.phone}</p>
                  <p><strong>Query:</strong> {formData.queryType}</p>
                  <p><strong>Class:</strong> {formData.classApplying}</p>
                  <p><strong>Message:</strong> {formData.message}</p>
                </div>
                <p className="text-xs text-slate-600">Please take these notes to the college office or use the official Facebook page. No information has been transmitted by this website.</p>
                <button type="button" onClick={() => setFormPrepared(false)} className="text-xs font-bold text-amber-800 hover:text-amber-900">Edit enquiry</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                    <input id="contact-name" type="text" name="fullName" required value={formData.fullName} onChange={handleChange} placeholder="Your name" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
                    <input id="contact-phone" type="tel" name="phone" required value={formData.phone} onChange={handleChange} placeholder="Your phone number" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="query-type" className="block font-semibold text-slate-700 mb-1">Query Type</label>
                    <select id="query-type" name="queryType" value={formData.queryType} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white">
                      <option>Admission Enquiry</option>
                      <option>Class & Subject Information</option>
                      <option>Fee & Document Information</option>
                      <option>Campus Visit</option>
                      <option>General Information</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="class-applying" className="block font-semibold text-slate-700 mb-1">Class</label>
                    <select id="class-applying" name="classApplying" value={formData.classApplying} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white">
                      <option>Select Class</option>
                      {['VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].map((grade) => <option key={grade}>Class {grade}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block font-semibold text-slate-700 mb-1">Questions *</label>
                  <textarea id="contact-message" name="message" required rows={5} value={formData.message} onChange={handleChange} placeholder="Write the details you want to confirm with the college..." className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>

                <button type="submit" className="bg-[#081B33] hover:bg-slate-900 text-white font-bold px-6 py-2.5 rounded-lg flex items-center gap-2 shadow-md transition-all">
                  <span>Prepare Enquiry Notes</span><ArrowRight className="w-4 h-4 text-amber-400" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#031428] text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl relative h-72">
            <div className="absolute inset-0 bg-slate-900/90 flex flex-col justify-between p-4">
              <div className="bg-[#081B33] border border-amber-400/40 p-3 rounded-xl flex items-center gap-3">
                <MapPin className="w-6 h-6 text-amber-400 shrink-0" />
                <div>
                  <h4 className="font-serif font-bold text-sm text-white">{SCHOOL_PROFILE.shortName}</h4>
                  <p className="text-[10px] text-slate-300">{SCHOOL_PROFILE.location}</p>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 bg-slate-800 px-2.5 py-1 rounded self-start">Nauranga · Bhitergaon · Kanpur Nagar</span>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <span className="text-amber-400 font-extrabold text-xs tracking-widest uppercase">VISIT THE CAMPUS</span>
            <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white">Verify Details In Person</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              An in-person visit is the most reliable way to confirm admission dates, fees, subjects, documents, office hours and facilities.
            </p>
            <a href={SCHOOL_PROFILE.directions} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-lg shadow-md">
              <span>Open Map Search</span><Navigation className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="lg:col-span-3 rounded-xl overflow-hidden border border-slate-800 hidden lg:block">
            <img src={IMAGES.heroStudents} alt="Representative students" className="w-full h-64 object-cover" />
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-center"><h2 className="text-3xl font-serif font-bold text-slate-900">Useful Next Steps</h2></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Admission Information', desc: 'Review verified class-range information and questions to ask.', icon: HelpCircle, action: 'View Admissions', tab: 'admissions' },
            { title: 'Academic Stages', desc: 'See the learning journey from class VI to XII.', icon: FileText, action: 'View Academics', tab: 'academics' },
            { title: 'Public Sources', desc: 'Use the linked directories and social profile for verification.', icon: ExternalLink, action: 'View Sources', tab: 'contact' },
            { title: 'Prepare Enquiry', desc: 'Organise your questions before visiting the campus.', icon: MessageSquare, action: 'Open Enquiry', tab: 'contact' },
          ].map((item) => (
            <div key={item.title} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3 hover:border-amber-400 transition-colors flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#081B33] text-amber-400 flex items-center justify-center"><item.icon className="w-5 h-5" /></div>
                <h4 className="font-serif font-bold text-sm text-slate-900">{item.title}</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
              <button onClick={() => item.title === 'Prepare Enquiry' ? onOpenApplyModal() : setActiveTab(item.tab)} className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 pt-2">
                <span>{item.action}</span><ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-950">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>Before launch, add an official phone number, email address and office hours only after the college administration approves them.</p>
        </div>
      </section>
    </div>
  );
};

import React, { useState } from 'react';
import { X, CheckCircle2, ArrowRight, User, Phone, BookOpen, AlertCircle, Facebook, MapPin } from 'lucide-react';
import { SCHOOL_PROFILE } from '../data/schoolData';

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const initialForm = {
  studentName: '',
  gradeApplying: 'Class VI',
  guardianName: '',
  phone: '',
  currentSchool: '',
  questions: '',
};

export const ApplyModal: React.FC<ApplyModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [prepared, setPrepared] = useState(false);
  const [formData, setFormData] = useState(initialForm);

  if (!isOpen) return null;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const resetAndClose = () => {
    setStep(1);
    setPrepared(false);
    setFormData(initialForm);
    onClose();
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setPrepared(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-fade-in font-sans" role="dialog" aria-modal="true" aria-labelledby="admission-enquiry-title">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]">
        <div className="bg-[#081B33] text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-500 text-slate-950 rounded-lg flex items-center justify-center font-bold font-serif">PG</div>
            <div>
              <h3 id="admission-enquiry-title" className="font-serif text-lg font-bold">Admission Enquiry Notes</h3>
              <p className="text-xs text-amber-400">Classes {SCHOOL_PROFILE.classes} · Front-end prototype</p>
            </div>
          </div>
          <button onClick={resetAndClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors" aria-label="Close enquiry form">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {prepared ? (
            <div className="py-4 space-y-5">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto"><CheckCircle2 className="w-10 h-10" /></div>
                <h3 className="text-2xl font-serif font-bold text-slate-900">Enquiry Notes Prepared</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  No data has been sent. Use this summary when visiting the college or contacting its public Facebook page.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 space-y-2">
                <p><strong>Student:</strong> {formData.studentName}</p>
                <p><strong>Class:</strong> {formData.gradeApplying}</p>
                <p><strong>Guardian:</strong> {formData.guardianName}</p>
                <p><strong>Phone:</strong> {formData.phone}</p>
                <p><strong>Current school:</strong> {formData.currentSchool || 'Not provided'}</p>
                <p><strong>Questions:</strong> {formData.questions || 'Please confirm admission dates, fees, subjects and required documents.'}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a href={SCHOOL_PROFILE.facebook} target="_blank" rel="noreferrer" className="bg-[#081B33] hover:bg-slate-900 text-white font-bold text-xs px-5 py-3 rounded-lg flex items-center justify-center gap-2">
                  <Facebook className="w-4 h-4 text-amber-400" /> Open Facebook Page
                </a>
                <a href={SCHOOL_PROFILE.directions} target="_blank" rel="noreferrer" className="border border-slate-300 hover:border-amber-400 text-slate-800 font-bold text-xs px-5 py-3 rounded-lg flex items-center justify-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-600" /> Open Map Search
                </a>
              </div>

              <button type="button" onClick={() => setPrepared(false)} className="w-full text-xs font-bold text-amber-700 hover:text-amber-800">Edit enquiry notes</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-950">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>This prototype does not connect to a school database. Confirm all session-specific details directly with the college.</p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 border-b border-slate-100 pb-3">
                <span className={step === 1 ? 'text-amber-700 font-bold' : ''}>1. Student</span>
                <span className={step === 2 ? 'text-amber-700 font-bold' : ''}>2. Guardian & Questions</span>
              </div>

              {step === 1 && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <label htmlFor="student-name" className="block text-xs font-semibold text-slate-700 mb-1">Student Full Name *</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input id="student-name" type="text" name="studentName" required value={formData.studentName} onChange={handleChange} placeholder="Student name" className="w-full pl-10 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="grade-applying" className="block text-xs font-semibold text-slate-700 mb-1">Class To Enquire About *</label>
                    <div className="relative">
                      <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <select id="grade-applying" name="gradeApplying" value={formData.gradeApplying} onChange={handleChange} className="w-full pl-10 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-400">
                        {['VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].map((grade) => <option key={grade}>Class {grade}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="current-school" className="block text-xs font-semibold text-slate-700 mb-1">Current / Previous School</label>
                    <input id="current-school" type="text" name="currentSchool" value={formData.currentSchool} onChange={handleChange} placeholder="Optional" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button type="button" onClick={() => setStep(2)} disabled={!formData.studentName} className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-5 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50">
                      Continue <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <label htmlFor="guardian-name" className="block text-xs font-semibold text-slate-700 mb-1">Parent / Guardian Name *</label>
                    <input id="guardian-name" type="text" name="guardianName" required value={formData.guardianName} onChange={handleChange} placeholder="Guardian name" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
                  </div>

                  <div>
                    <label htmlFor="guardian-phone" className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input id="guardian-phone" type="tel" name="phone" required value={formData.phone} onChange={handleChange} placeholder="Phone number" className="w-full pl-10 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enquiry-questions" className="block text-xs font-semibold text-slate-700 mb-1">Questions To Confirm</label>
                    <textarea id="enquiry-questions" name="questions" rows={4} value={formData.questions} onChange={handleChange} placeholder="Admission dates, fees, subjects, documents, facilities..." className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
                  </div>

                  <div className="flex justify-between pt-2">
                    <button type="button" onClick={() => setStep(1)} className="bg-slate-100 text-slate-700 font-semibold text-sm px-4 py-2 rounded-lg hover:bg-slate-200">Back</button>
                    <button type="submit" disabled={!formData.guardianName || !formData.phone} className="bg-[#081B33] hover:bg-slate-900 text-white font-bold text-sm px-6 py-2.5 rounded-lg flex items-center gap-2 shadow-md disabled:opacity-50">
                      Prepare Summary
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

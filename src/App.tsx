import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './views/HomePage';
import { AboutUsPage } from './views/AboutUsPage';
import { AcademicsPage } from './views/AcademicsPage';
import { CampusLifePage } from './views/CampusLifePage';
import { FacilitiesGalleryPage } from './views/FacilitiesGalleryPage';
import { AdmissionsPage } from './views/AdmissionsPage';
import { ContactUsPage } from './views/ContactUsPage';

import { ApplyModal } from './components/ApplyModal';
import { ProspectusModal } from './components/ProspectusModal';
import { VirtualTourModal } from './components/VirtualTourModal';
import { ImageLightboxModal } from './components/ImageLightboxModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [prospectusModalOpen, setProspectusModalOpen] = useState(false);
  const [virtualTourOpen, setVirtualTourOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ title: string; src: string } | null>(null);

  // Scroll to top whenever tab changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const handleSelectImage = (title: string, src: string) => {
    setSelectedImage({ title, src });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-900">
      
      {/* Persistent Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenApplyModal={() => setApplyModalOpen(true)}
      />

      {/* Main Page Content Views */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomePage
            setActiveTab={setActiveTab}
            onOpenApplyModal={() => setApplyModalOpen(true)}
            onOpenVirtualTour={() => setVirtualTourOpen(true)}
            onSelectImage={handleSelectImage}
          />
        )}

        {activeTab === 'about' && (
          <AboutUsPage
            setActiveTab={setActiveTab}
            onOpenApplyModal={() => setApplyModalOpen(true)}
          />
        )}

        {activeTab === 'academics' && (
          <AcademicsPage
            setActiveTab={setActiveTab}
            onOpenApplyModal={() => setApplyModalOpen(true)}
          />
        )}

        {activeTab === 'admissions' && (
          <AdmissionsPage
            onOpenApplyModal={() => setApplyModalOpen(true)}
            onOpenProspectus={() => setProspectusModalOpen(true)}
          />
        )}

        {activeTab === 'campus-life' && (
          <CampusLifePage
            setActiveTab={setActiveTab}
            onOpenApplyModal={() => setApplyModalOpen(true)}
            onSelectImage={handleSelectImage}
          />
        )}

        {(activeTab === 'facilities' || activeTab === 'gallery') && (
          <FacilitiesGalleryPage
            setActiveTab={setActiveTab}
            onOpenApplyModal={() => setApplyModalOpen(true)}
            onSelectImage={handleSelectImage}
          />
        )}

        {activeTab === 'contact' && (
          <ContactUsPage
            setActiveTab={setActiveTab}
            onOpenApplyModal={() => setApplyModalOpen(true)}
          />
        )}
      </main>

      {/* Persistent Footer */}
      <Footer setActiveTab={setActiveTab} />

      {/* Interactive Modals */}
      <ApplyModal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
      />

      <ProspectusModal
        isOpen={prospectusModalOpen}
        onClose={() => setProspectusModalOpen(false)}
      />

      <VirtualTourModal
        isOpen={virtualTourOpen}
        onClose={() => setVirtualTourOpen(false)}
      />

      <ImageLightboxModal
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        title={selectedImage?.title || 'Gallery Preview'}
        imageSrc={selectedImage?.src || ''}
      />

    </div>
  );
}

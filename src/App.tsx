import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { QueueModal } from './components/QueueModal';
import { EmergencyModal } from './components/EmergencyModal';
import { HomeView } from './views/HomeView';
import { ServicesView } from './views/ServicesView';
import { FacilitiesView } from './views/FacilitiesView';
import { DoctorsView } from './views/DoctorsView';
import { AboutView } from './views/AboutView';
import { OnlineRegistrationView } from './views/OnlineRegistrationView';
import { applyRouteMeta, newsIdFromPath, pathForTab, routeForPath } from './utils/routes';
import { NewsListView } from './views/NewsListView';
import { NewsDetailView } from './views/NewsDetailView';

export const App: React.FC = () => {
  // Pages are real URLs (History API) so each page can be indexed and shared.
  // A news post (/berita/<id>-<slug>) shows under the "berita" tab with its id.
  const readLocation = () => {
    const newsId = newsIdFromPath(window.location.pathname);
    return { tab: newsId ? 'berita' : routeForPath(window.location.pathname).route.tab, newsId };
  };
  const [location, setLocation] = useState(readLocation);
  const activeTab = location.tab;

  const navigate = (path: string) => {
    if (window.location.pathname !== path) window.history.pushState(null, '', path);
    setLocation(readLocation());
    window.scrollTo({ top: 0 });
  };

  const setActiveTab = (tab: string) => {
    const path = pathForTab(tab);
    if (window.location.pathname !== path) window.history.pushState(null, '', path);
    setLocation(readLocation());
  };

  useEffect(() => {
    const onPop = () => setLocation(readLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // News posts set their own title/meta once the post has loaded (NewsDetailView).
  useEffect(() => {
    if (location.newsId) return;
    const { route, known } = routeForPath(window.location.pathname);
    applyRouteMeta(route, known);
  }, [location]);
  const [isQueueOpen, setIsQueueOpen] = useState<boolean>(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState<boolean>(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | undefined>(undefined);

  const handleOpenQueue = (doctorId?: string) => {
    // When clicking queue registration, direct to the official online registration view
    setSelectedDoctorId(doctorId);
    setActiveTab('pendaftaran');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff] text-[#0b1c30]">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQueue={() => handleOpenQueue()}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'beranda' && (
          <HomeView
            setActiveTab={setActiveTab}
            onNavigate={navigate}
            onOpenQueue={() => handleOpenQueue()}
            onOpenEmergency={() => setIsEmergencyOpen(true)}
          />
        )}

        {activeTab === 'berita' && !location.newsId && <NewsListView onNavigate={navigate} />}

        {activeTab === 'berita' && location.newsId && (
          <NewsDetailView key={location.newsId} newsId={location.newsId} onNavigate={navigate} />
        )}

        {activeTab === 'pendaftaran' && (
          <OnlineRegistrationView
            onOpenEmergency={() => setIsEmergencyOpen(true)}
          />
        )}

        {activeTab === 'layanan' && (
          <ServicesView
            onOpenQueue={() => handleOpenQueue()}
            onOpenEmergency={() => setIsEmergencyOpen(true)}
          />
        )}

        {activeTab === 'fasilitas' && (
          <FacilitiesView
            onOpenQueue={() => handleOpenQueue()}
          />
        )}

        {activeTab === 'jadwal' && (
          <DoctorsView
            onSelectDoctorForQueue={(docId) => handleOpenQueue(docId)}
          />
        )}

        {activeTab === 'tentang' && (
          <AboutView />
        )}
      </main>

      {/* Footer */}
      <Footer
        setActiveTab={setActiveTab}
        onOpenQueue={() => handleOpenQueue()}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
      />

      {/* Raised Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
        onOpenQueue={() => handleOpenQueue()}
      />

      {/* Global Interactive Modals */}
      <QueueModal
        isOpen={isQueueOpen}
        onClose={() => setIsQueueOpen(false)}
        defaultDoctorId={selectedDoctorId}
      />

      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
      />
    </div>
  );
};

export default App;

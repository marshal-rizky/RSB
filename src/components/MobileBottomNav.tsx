import React from 'react';
import { Home, Calendar, PhoneCall, ClipboardList, Info } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenEmergency: () => void;
  onOpenQueue: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenEmergency,
  onOpenQueue,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(13,34,64,0.08)] lg:hidden px-2 py-1.5">
      <div className="flex items-center justify-around relative">
        {/* Beranda */}
        <button
          onClick={() => {
            setActiveTab('beranda');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer ${
            activeTab === 'beranda' ? 'text-[#0d2240] font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <Home className={`w-5 h-5 ${activeTab === 'beranda' ? 'text-[#0d2240]' : 'text-slate-400'}`} />
          <span className="text-[10px] mt-0.5">Beranda</span>
        </button>

        {/* Jadwal Dokter */}
        <button
          onClick={() => {
            setActiveTab('jadwal');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer ${
            activeTab === 'jadwal' ? 'text-[#0d2240] font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <Calendar className={`w-5 h-5 ${activeTab === 'jadwal' ? 'text-[#0d2240]' : 'text-slate-400'}`} />
          <span className="text-[10px] mt-0.5">Jadwal</span>
        </button>

        {/* Elevated Center Red Emergency IGD Button */}
        <div className="relative -top-5 flex flex-col items-center">
          <button
            onClick={onOpenEmergency}
            className="pulse-emergency w-13 h-13 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg border-4 border-white transition-transform active:scale-95 cursor-pointer"
            aria-label="Panggilan Darurat IGD 24 Jam"
          >
            <PhoneCall className="w-6 h-6 text-white animate-pulse" />
          </button>
          <span className="text-[10px] font-extrabold text-red-600 tracking-tight mt-1">IGD 24 JAM</span>
        </div>

        {/* Antrean Online */}
        <button
          onClick={onOpenQueue}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer ${
            activeTab === 'pendaftaran' ? 'text-[#0d2240] font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <ClipboardList className={`w-5 h-5 ${activeTab === 'pendaftaran' ? 'text-[#0d2240]' : 'text-slate-400'}`} />
          <span className="text-[10px] mt-0.5">Daftar JKN</span>
        </button>

        {/* Tentang RS */}
        <button
          onClick={() => {
            setActiveTab('tentang');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer ${
            activeTab === 'tentang' ? 'text-[#0d2240] font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          <Info className={`w-5 h-5 ${activeTab === 'tentang' ? 'text-[#0d2240]' : 'text-slate-400'}`} />
          <span className="text-[10px] mt-0.5">Tentang</span>
        </button>
      </div>
    </nav>
  );
};

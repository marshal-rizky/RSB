import React, { useState } from 'react';
import { PhoneCall, Clock, Award, CalendarCheck, AlertCircle, Menu, X, Shield } from 'lucide-react';
import { getAssetUrl } from '../utils/assetHelper';
import { pathForTab } from '../utils/routes';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenQueue: () => void;
  onOpenEmergency: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenQueue,
  onOpenEmergency,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'layanan', label: 'Pelayanan Medis' },
    { id: 'fasilitas', label: 'Fasilitas Unggulan' },
    { id: 'jadwal', label: 'Jadwal Dokter' },
    { id: 'berita', label: 'Berita' },
    { id: 'tentang', label: 'Tentang RS' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-xs border-b border-slate-200">
      {/* Top Institutional Bar */}
      <div className="bg-[#000b21] text-white py-1.5 px-3 sm:px-6 lg:px-8 border-b border-[#0d2240] text-[11px] sm:text-xs font-medium">
        <div className="max-w-[1440px] mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center space-x-2.5 text-slate-300">
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold tracking-wide whitespace-nowrap">
              <Shield className="w-3.5 h-3.5 shrink-0" />
              PUSAT KEDOKTERAN KEPOLISIAN & KESEHATAN POLRI
            </span>
            <span className="hidden md:inline text-slate-600">|</span>
            <span className="hidden md:flex items-center gap-1 text-slate-300 whitespace-nowrap">
              <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Terakreditasi KARS Paripurna ⭐⭐⭐⭐⭐
            </span>
          </div>

          <div className="flex items-center space-x-3.5">
            <div className="hidden lg:flex items-center gap-1.5 text-slate-300 whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>IGD 24 Jam Siaga</span>
            </div>
            <button
              onClick={onOpenEmergency}
              className="flex items-center gap-1 text-red-400 hover:text-red-300 font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <PhoneCall className="w-3.5 h-3.5 animate-pulse text-red-500 shrink-0" />
              <span>Hotline Darurat: (021) 723-3333 / 110</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20 gap-2 xl:gap-4">
          {/* Hospital Emblems & Title - Guaranteed No Line Break */}
          <div 
            onClick={() => { setActiveTab('beranda'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer group py-1"
          >
            <div className="flex items-center gap-1.5 shrink-0">
              <img
                src={getAssetUrl('/assets/images/lambang_polri.png')}
                alt="Lambang Polri"
                className="h-9 sm:h-11 w-auto object-contain transition-transform group-hover:scale-105 shrink-0"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <img
                src={getAssetUrl('/assets/images/lemdiklat_polri.png')}
                alt="Lemdiklat Polri"
                className="h-9 sm:h-11 w-auto object-contain transition-transform group-hover:scale-105 shrink-0"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
            </div>
            <div className="flex flex-col justify-center whitespace-nowrap shrink-0">
              <span className="text-sm sm:text-base lg:text-[17px] font-black text-[#000b21] tracking-tight leading-none group-hover:text-[#0d2240] whitespace-nowrap">
                RS BHAYANGKARA TK. III
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-amber-700 tracking-wider uppercase mt-1 leading-none whitespace-nowrap">
                LEMDIKLAT POLRI
              </span>
              <span className="text-[9px] sm:text-[10px] text-slate-500 font-medium leading-none mt-1 hidden sm:block whitespace-nowrap">
                Wilayah Jakarta Selatan
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links - Compact & Streamlined */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 shrink-0">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={pathForTab(item.id)}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === item.id
                    ? 'bg-[#0d2240] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#000b21] hover:bg-slate-100/80'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop Action Buttons - Proportional & Compact */}
          <div className="hidden sm:flex items-center gap-2 xl:gap-2.5 shrink-0">
            <button
              onClick={onOpenEmergency}
              className="pulse-emergency bg-red-600 hover:bg-red-700 text-white font-extrabold text-[11px] xl:text-xs uppercase px-2.5 xl:px-3 py-2 rounded-lg flex items-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>IGD 24 JAM</span>
            </button>
            <button
              id="btn-nav-daftar-antrean"
              onClick={onOpenQueue}
              className={`font-bold text-[11px] xl:text-xs px-3 xl:px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow-xs transition-all cursor-pointer border whitespace-nowrap ${
                activeTab === 'pendaftaran'
                  ? 'bg-amber-500 hover:bg-amber-400 text-[#000b21] border-amber-400 ring-2 ring-amber-300/50 shadow-md'
                  : 'bg-[#000b21] hover:bg-[#0d2240] text-white border-[#0d2240]'
              }`}
            >
              <CalendarCheck className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'pendaftaran' ? 'text-[#000b21]' : 'text-amber-400'}`} />
              <span className="hidden xl:inline">Daftar Antrean Online</span>
              <span className="xl:hidden">Antrean Online</span>
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <button
              onClick={onOpenEmergency}
              className="sm:hidden pulse-emergency bg-red-600 text-white p-2 rounded-lg"
              title="IGD 24 Jam"
              aria-label="IGD 24 Jam"
            >
              <PhoneCall className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
              aria-label="Buka Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2 animate-in slide-in-from-top-2 shadow-lg">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={pathForTab(item.id)}
              onClick={(e) => {
                e.preventDefault();
                setActiveTab(item.id);
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`block w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#0d2240] text-white'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQueue();
              }}
              className="w-full bg-[#000b21] text-white font-semibold text-sm py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4 text-amber-400" />
              <span>Daftar Antrean Online</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenEmergency();
              }}
              className="w-full bg-red-600 text-white font-bold text-sm py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Instalasi Gawat Darurat (IGD 24 Jam)</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

import React from 'react';
import { X, PhoneCall, ShieldAlert, HeartPulse, Clock, Navigation } from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border-2 border-red-500 animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-800 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
              <PhoneCall className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg leading-tight flex items-center gap-2">
                <span>INSTALASI GAWAT DARURAT (IGD) 24 JAM</span>
              </h3>
              <p className="text-red-100 text-xs">RS Bhayangkara Tk. III Lemdiklat POLRI</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Quick Call Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href="tel:0217233333"
              className="bg-red-600 hover:bg-red-700 text-white p-4 rounded-xl flex items-center gap-3 shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-[10px] uppercase font-bold tracking-wider text-red-200">Hotline Langsung IGD</div>
                <div className="text-base font-extrabold tracking-tight">(021) 723-3333</div>
              </div>
            </a>

            <a
              href="tel:110"
              className="bg-[#000b21] hover:bg-[#0d2240] text-white p-4 rounded-xl flex items-center gap-3 shadow-md transition-all group border border-slate-800"
            >
              <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-[10px] uppercase font-bold tracking-wider text-amber-300">Call Center POLRI</div>
                <div className="text-base font-extrabold tracking-tight">Layanan 110 (Bebas Pulsa)</div>
              </div>
            </a>
          </div>

          {/* Triase Guide */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <HeartPulse className="w-4 h-4 text-red-600" />
              <h4 className="font-bold text-sm text-[#000b21] uppercase tracking-wider">
                Panduan Tingkat Kegawatan Triase (ATS)
              </h4>
            </div>

            <div className="space-y-2.5">
              {/* Level 1: Merah */}
              <div className="p-3.5 rounded-xl border border-red-200 bg-red-50 flex items-start gap-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-600 text-white shrink-0 mt-0.5">
                  LEVEL 1 (MERAH)
                </span>
                <div className="text-xs">
                  <div className="font-bold text-red-900">Resusitasi & Kritis Mengancam Jiwa</div>
                  <div className="text-red-800 mt-0.5">
                    Henti napas/jantung, trauma parah tidak sadar, stroke akut, serangan jantung. 
                    <strong className="block font-semibold mt-0.5">Waktu Respon: Segera (0 Menit)</strong>
                  </div>
                </div>
              </div>

              {/* Level 2: Kuning */}
              <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 flex items-start gap-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-600 text-white shrink-0 mt-0.5">
                  LEVEL 2 (KUNING)
                </span>
                <div className="text-xs">
                  <div className="font-bold text-amber-900">Urgent / Gawat Tidak Darurat Segera</div>
                  <div className="text-amber-800 mt-0.5">
                    Nyeri dada sedang, patah tulang tertutup/terbuka terkontrol, demam tinggi anak kejang.
                    <strong className="block font-semibold mt-0.5">Waktu Respon: Kurang dari 10 Menit</strong>
                  </div>
                </div>
              </div>

              {/* Level 3: Hijau */}
              <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 flex items-start gap-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-600 text-white shrink-0 mt-0.5">
                  LEVEL 3 (HIJAU)
                </span>
                <div className="text-xs">
                  <div className="font-bold text-emerald-900">Non-Urgent / Tidak Mengancam Jiwa</div>
                  <div className="text-emerald-800 mt-0.5">
                    Luka lecet ringan, batuk pilek ringan tanpa sesak, kontrol luka ringan.
                    <strong className="block font-semibold mt-0.5">Waktu Respon: Sesuai Urutan Antrean</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Location & Navigation */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <Navigation className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Akses IGD langsung di Sayap Kiri Gedung Utama (Bebas Hambatan)</span>
            </div>
            <a
              href="https://maps.app.goo.gl/G4ZVqZzzGf8VDhKz7"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline font-bold shrink-0 ml-2"
            >
              Buka Peta &rarr;
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>Dokter Spesialis On-Call 24/7</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

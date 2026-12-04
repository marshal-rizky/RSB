import React from 'react';
import { Phone, MapPin, Mail, Clock, Award, ChevronRight } from 'lucide-react';
import { getAssetUrl } from '../utils/assetHelper';

interface FooterProps {
  setActiveTab: (tab: string) => void;
  onOpenQueue: () => void;
  onOpenEmergency: () => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab, onOpenQueue, onOpenEmergency }) => {
  return (
    <footer className="bg-[#000b21] text-slate-300 pt-16 pb-24 md:pb-12 border-t-4 border-amber-600">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Col 1: Institutional Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={getAssetUrl('/assets/images/lambang_polri.png')}
                alt="Lambang Polri"
                className="h-12 w-auto object-contain"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <img
                src={getAssetUrl('/assets/images/lemdiklat_polri.png')}
                alt="Lemdiklat Polri"
                className="h-12 w-auto object-contain"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <div>
                <h4 className="text-white font-extrabold text-base tracking-tight leading-tight">
                  RS BHAYANGKARA TK. III
                </h4>
                <p className="text-amber-500 font-bold text-xs tracking-wider uppercase">
                  LEMDIKLAT POLRI
                </p>
              </div>
            </div>

            <p className="text-slate-400 text-sm leading-relaxed">
              Rumah Sakit pilihan bagi Pegawai Negeri pada Polri, keluarga, dan masyarakat umum di wilayah Jakarta Selatan. Melayani dengan peduli dan sepenuh hati.
            </p>

            <div className="flex items-center gap-2 pt-1 text-xs text-amber-300 font-bold bg-[#0d2240] p-3 rounded-lg border border-amber-500/30">
              <Award className="w-4 h-4 shrink-0 text-amber-400" />
              <span>Motto: “Melayani dengan Peduli dan Sepenuh Hati”</span>
            </div>
          </div>

          {/* Col 2: Poliklinik & Layanan Utama */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-base border-b border-slate-800 pb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Poliklinik Unggulan
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5" onClick={() => setActiveTab('layanan')}>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" /> Instalasi Gawat Darurat 24 Jam
              </li>
              <li className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5" onClick={() => setActiveTab('jadwal')}>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" /> Poli Jantung & Pembuluh Darah
              </li>
              <li className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5" onClick={() => setActiveTab('jadwal')}>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" /> Poli Bedah & Rekonstruksi Trauma
              </li>
              <li className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5" onClick={() => setActiveTab('jadwal')}>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" /> Poli Penyakit Dalam & Hematologi
              </li>
              <li className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5" onClick={() => setActiveTab('layanan')}>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" /> Pusat Medical Check Up (MCU) Polri
              </li>
              <li className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5" onClick={() => setActiveTab('fasilitas')}>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" /> CT-Scan 128 Slice & Radiologi Digital
              </li>
            </ul>
          </div>

          {/* Col 3: Navigasi Cepat & Pasien */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-base border-b border-slate-800 pb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Akses Pasien
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button onClick={onOpenQueue} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500" /> Pendaftaran Berobat Online (Mobile JKN)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('jadwal')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500" /> Jadwal Praktik Dokter Terkini
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('beranda')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500" /> Informasi Ketersediaan Kamar Rawat Inap
                </button>
              </li>
              <li>
                <button onClick={onOpenEmergency} className="hover:text-red-400 font-medium text-red-500 transition-colors flex items-center gap-1.5 cursor-pointer text-left">
                  <ChevronRight className="w-3.5 h-3.5 text-red-500" /> Panduan Triase Pasien Gawat Darurat
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('tentang')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500" /> Hak & Kewajiban Pasien
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Kontak & Lokasi */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-base border-b border-slate-800 pb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Kontak & Lokasi
            </h4>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-1" />
                <div>
                  <p className="text-slate-300 leading-snug">Kawasan Lemdiklat POLRI, Jl. Ciputat Raya No.40, Pd. Pinang, Kebayoran Lama, Jakarta Selatan</p>
                  <a
                    href="https://maps.app.goo.gl/G4ZVqZzzGf8VDhKz7"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-bold mt-1.5 transition-colors group"
                  >
                    <span>Petunjuk Arah Google Maps</span>
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Informasi: (021) 723-3330</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-red-500 shrink-0" />
                <span className="text-red-400 font-bold">Hotline IGD: (021) 723-3333 / 110</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-500 shrink-0" />
                <a
                  href="mailto:rs@rsbhayangkaralemdiklatpolri.com"
                  className="hover:text-amber-400 transition-colors break-all"
                >
                  rs@rsbhayangkaralemdiklatpolri.com
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Pelayanan IGD: 24 Jam Non-Stop</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 mt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Rumah Sakit Bhayangkara Tk. III Lemdiklat POLRI. Hak Cipta Dilindungi Undang-Undang.</p>
          <div className="flex items-center space-x-6 text-slate-400">
            <span>Rastra Sewakottama</span>
            <span>•</span>
            <span>Dokkes Presisi</span>
            <span>•</span>
            <span>Kemenkes RI</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

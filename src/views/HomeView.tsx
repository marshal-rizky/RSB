import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  CalendarCheck, 
  PhoneCall, 
  ChevronRight, 
  Activity, 
  Bed, 
  Search, 
  FileCheck2, 
  Stethoscope, 
  Microscope, 
  Ambulance, 
  CheckCircle2, 
  User, 
  MapPin, 
  Navigation 
} from 'lucide-react';
import { DOCTORS, SERVICES } from '../data/mockData';
import { getDoctorImageUrl, getAssetUrl } from '../utils/assetHelper';
import { useContent, useLiveContent } from '../utils/content';
import { NewsSection } from '../components/NewsSection';
import type { NewsItem } from '../components/NewsCard';
import { getDoctorAvailability, getWibNow, useWibClock } from '../utils/scheduleHelper';

interface BedRoom {
  id: string;
  type: string; // ruang, e.g. "Lantai 4"
  room?: string;
  total: number;
  available: number;
  updatedAt?: string;
}

// SIMRS mengirim tiap beberapa menit; 2 jam tanpa pembaruan berarti sinkron berhenti.
const BED_STALE_MS = 2 * 60 * 60 * 1000;
const SHOW_BED_STATUS_WIDGET = true;

// Data disimpan per kamar (SIMRS Khanza / CMS); website menampilkan tiap kamar di bawah ruangnya.
function groupBedsByWard(rooms: BedRoom[]) {
  const byClass = new Map<string, { type: string; total: number; available: number; rooms: BedRoom[] }>();
  for (const r of rooms) {
    const g = byClass.get(r.type) ?? { type: r.type, total: 0, available: 0, rooms: [] };
    g.total += r.total;
    g.available += r.available;
    g.rooms.push(r);
    byClass.set(r.type, g);
  }
  return [...byClass.values()];
}

// NICU and Perina count incubators, not beds.
const bedUnit = (ward: string) => (/nicu|perina/i.test(ward) ? 'inkubator' : 'bed');

// "101" -> "Kamar 101"; names like "VIP 1" stay as entered.
const roomLabel = (r: BedRoom) => {
  const name = (r.room || r.type).trim();
  return /^\d/.test(name) ? `Kamar ${name}` : name;
};

interface HomeViewProps {
  setActiveTab: (tab: string) => void;
  onNavigate: (path: string) => void;
  onOpenQueue: () => void;
  onOpenEmergency: () => void;
}

const DoctorCardImage: React.FC<{ doc: (typeof DOCTORS)[0] }> = ({ doc }) => {
  const [currentSrc, setCurrentSrc] = useState(() => getDoctorImageUrl(doc.image));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setCurrentSrc(getDoctorImageUrl(doc.image));
    setAttempt(0);
  }, [doc.image]);

  const cleanName = doc.name.replace(/^(drg?\.|psi\.)\s*/i, '').trim();
  const initials = cleanName
    .split(/\s+/)
    .slice(0, 2)
    .map((w: string) => w[0])
    .join('')
    .toUpperCase();

  const handleImageError = () => {
    const rawFilename = doc.image.split('/').pop() || '';
    const baseName = rawFilename.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    if (attempt === 0) {
      setAttempt(1);
      setCurrentSrc(`./assets/images/doctors/${baseName}.png`);
    } else if (attempt === 1) {
      setAttempt(2);
      setCurrentSrc(`/assets/images/doctors/${baseName}.png`);
    } else if (attempt === 2) {
      setAttempt(3);
      setCurrentSrc(`assets/images/doctors/${baseName}.png`);
    } else if (attempt === 3) {
      setAttempt(4);
      setCurrentSrc(`./assets/images/doctors/${baseName}.jpg`);
    } else {
      setAttempt(5);
    }
  };

  if (attempt >= 5) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#0d2240] to-[#000b21] flex flex-col items-center justify-center text-white p-3 select-none">
        <User className="w-12 h-12 text-amber-400 mb-2" />
        <span className="text-sm font-black tracking-wider text-amber-300">{initials}</span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={doc.name}
      loading="lazy"
      className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
      onError={handleImageError}
    />
  );
};

export const HomeView: React.FC<HomeViewProps> = ({
  setActiveTab,
  onNavigate,
  onOpenQueue,
  onOpenEmergency,
}) => {
  const doctors = useContent('doctors', DOCTORS);
  const services = useContent('services', SERVICES);
  const now = useWibClock(60000);
  const wibInfo = getWibNow(now);
  const news = useContent<NewsItem>('news', []);
  const beds = useLiveContent<BedRoom>('beds', 30000);
  const bedClasses = beds ? groupBedsByWard(beds) : [];
  // Compare as instants: stored timestamps may carry different UTC offsets.
  const newestMs = beds?.reduce((max, b) => Math.max(max, b.updatedAt ? Date.parse(b.updatedAt) || 0 : 0), 0) ?? 0;
  const newestDate = newestMs ? new Date(newestMs) : null;
  const bedsStale = !newestDate || Date.now() - newestDate.getTime() > BED_STALE_MS;

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#000b21] via-[#0d2240] to-[#051429] text-white pt-12 pb-20 px-4 md:px-8 overflow-hidden">
        {/* Subtle decorative background grid pattern */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#cbdbf5_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headlines & Call to Actions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 bg-[#1e3a8a]/40 border border-blue-400/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>RS Bhayangkara Lemdiklat POLRI</span>
                </div>
                <div className="inline-flex items-center gap-1.5 bg-amber-500/20 border border-amber-400/30 px-3 py-1.5 rounded-full text-xs font-bold text-amber-300">
                  <span>Motto: “Melayani dengan Peduli dan Sepenuh Hati”</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                Pelayanan Kesehatan <span className="text-amber-400">Pilihan</span> di Wilayah Jakarta Selatan
              </h1>

              <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl">
                Menjadi Rumah Sakit pilihan bagi Pegawai Negeri pada Polri dan keluarga serta masyarakat umum di wilayah Jakarta Selatan. Menyediakan layanan unggulan <em>One Stop Service</em> spesialis Penyakit Dalam dan Bedah Mulut tanpa antrian.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={onOpenQueue}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-amber-600/30 transition-all flex items-center gap-2 text-sm cursor-pointer"
                >
                  <CalendarCheck className="w-5 h-5" />
                  <span>Daftar Antrean Online</span>
                </button>

                <button
                  onClick={onOpenEmergency}
                  className="pulse-emergency bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-3.5 rounded-xl shadow-lg shadow-red-600/30 transition-all flex items-center gap-2 text-sm cursor-pointer"
                >
                  <PhoneCall className="w-5 h-5" />
                  <span>Hotline IGD 24 Jam</span>
                </button>

                <button
                  onClick={() => setActiveTab('jadwal')}
                  className="bg-white/10 hover:bg-white/20 text-white font-semibold px-5 py-3.5 rounded-xl border border-white/20 transition-all flex items-center gap-2 text-sm cursor-pointer"
                >
                  <Search className="w-5 h-5 text-blue-300" />
                  <span>Cari Dokter</span>
                </button>
              </div>

              {/* Fast Stats Row */}
              <div className="pt-6 border-t border-slate-700/60 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <div className="text-2xl font-black text-white">24/7</div>
                  <div className="text-xs text-slate-400">IGD & Ambulans Siaga</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-amber-400">5 Bintang</div>
                  <div className="text-xs text-slate-400">Akreditasi KARS Paripurna</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-white">40+</div>
                  <div className="text-xs text-slate-400">Dokter Spesialis & Sub</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-emerald-400">98.4%</div>
                  <div className="text-xs text-slate-400">Indeks Kepuasan Pasien</div>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700 bg-slate-900 group">
                <img
                  src={getAssetUrl('/assets/images/rsb-gedung.jpg')}
                  alt="Gedung Utama RS Bhayangkara Lemdiklat Polri"
                  className="w-full h-80 sm:h-96 object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getAssetUrl('/assets/images/rsb_gedung.jpg');
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#000b21]/90 via-transparent to-transparent"></div>
                
                {/* Floating Info Pill */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-xl text-slate-900 shadow-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5" /> Sentra Pelayanan Medis Presisi
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      Buka 24 Jam
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">
                    Fasilitas IGD terpadu, poliklinik eksekutif, dan pusat forensik berstandar nasional.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Strip */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 -mt-10 relative z-20">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-4 md:p-6 grid grid-cols-2 md:grid-cols-5 gap-4">
          <button
            onClick={() => setActiveTab('jadwal')}
            className="flex flex-col items-center text-center p-3 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0d2240] flex items-center justify-center mb-2 group-hover:bg-[#0d2240] group-hover:text-white transition-colors">
              <Stethoscope className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-slate-900">Jadwal Praktik Dokter</span>
            <span className="text-[10px] text-slate-500">Cek kuota & spesialis</span>
          </button>

          <button
            onClick={onOpenQueue}
            className="flex flex-col items-center text-center p-3 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-2 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-slate-900">Antrean Online</span>
            <span className="text-[10px] text-slate-500">Daftar poli mandiri</span>
          </button>

          <button
            onClick={() => setActiveTab('layanan')}
            className="flex flex-col items-center text-center p-3 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-2 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-slate-900">Medical Check Up</span>
            <span className="text-[10px] text-slate-500">Seleksi Polri & Umum</span>
          </button>

          <button
            onClick={() => setActiveTab('fasilitas')}
            className="flex flex-col items-center text-center p-3 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center mb-2 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <Microscope className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-slate-900">CT-Scan & Diagnostik</span>
            <span className="text-[10px] text-slate-500">Laboratorium terpadu</span>
          </button>

          <button
            onClick={onOpenEmergency}
            className="col-span-2 md:col-span-1 flex flex-col items-center text-center p-3 rounded-xl bg-red-50 hover:bg-red-100 transition-colors group cursor-pointer border border-red-200"
          >
            <div className="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
              <Ambulance className="w-6 h-6 animate-bounce" />
            </div>
            <span className="text-xs font-extrabold text-red-700">IGD 24 Jam Siaga</span>
            <span className="text-[10px] text-red-600 font-medium">Hotline (021) 723-3333</span>
          </button>
        </div>
      </section>

      {/* Ketersediaan bed per kamar, dikelompokkan per ruang (dari SIMRS Khanza / CMS) */}
      {SHOW_BED_STATUS_WIDGET && beds && beds.length > 0 && (
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="bg-[#eff4ff] rounded-2xl border border-blue-200 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-blue-200/80 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Bed className="w-5 h-5 text-[#0d2240]" />
                <h3 className="font-extrabold text-base text-[#000b21]">
                  KETERSEDIAAN TEMPAT TIDUR RAWAT INAP
                </h3>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Diperbarui otomatis dari SIMRS Khanza dan pengecekan petugas di kamar rawat inap
              </p>
            </div>
            {bedsStale ? (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-100 px-3 py-1 rounded-full w-fit">
                <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                <span>
                  Data tertunda
                  {newestDate && ` · terakhir ${newestDate.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })} WIB`}
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full w-fit">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping"></span>
                <span>Diperbarui {newestDate!.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })} WIB</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-4">
            {bedClasses.map((cls) => (
              <div key={cls.type} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-slate-100">
                  <span className="text-sm font-extrabold text-[#000b21] line-clamp-1">{cls.type}</span>
                  <span className="text-[11px] text-slate-500 whitespace-nowrap">
                    <span className="font-bold text-slate-700">{cls.available}</span> kosong dari {cls.total}
                  </span>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {cls.rooms.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-700 line-clamp-1">{roomLabel(r)}</span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 font-semibold ${
                          r.available > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {r.available > 0 ? `${r.available} kosong dari ${r.total}` : `Penuh (${r.total} ${bedUnit(r.type)})`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Featured Services Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">
              KOMPREHENSIF & PARIPURNA
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#000b21] tracking-tight mt-1">
              Layanan Medis & Fasilitas Unggulan
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('layanan')}
            className="text-xs font-bold text-[#0d2240] hover:text-blue-900 flex items-center gap-1 group cursor-pointer"
          >
            <span>Lihat Semua Layanan Medis</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.slice(0, 6).map((service) => (
            <div
              key={service.id}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#eff4ff] text-[#0d2240] flex items-center justify-center mb-4 group-hover:bg-[#000b21] group-hover:text-amber-400 transition-colors">
                  <Activity className="w-6 h-6" />
                </div>
                <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider">
                  {service.category}
                </span>
                <h3 className="font-extrabold text-base text-slate-900 mt-1 mb-2">
                  {service.name}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {service.description}
                </p>
                <ul className="space-y-1.5 border-t border-slate-100 pt-3">
                  {service.features.map((feat, idx) => (
                    <li key={idx} className="text-xs text-slate-600 flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100">
                <button
                  onClick={onOpenQueue}
                  className="w-full py-2 bg-slate-50 hover:bg-[#0d2240] hover:text-white text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer text-center"
                >
                  Pendaftaran Online
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Doctors Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="bg-[#f8f9ff] rounded-3xl p-6 sm:p-10 border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">
                TIM MEDIS AHLI • HARI {wibInfo.dayName.toUpperCase()} ({wibInfo.dateFormatted})
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#000b21] tracking-tight mt-1">
                Dokter Spesialis Praktik Hari Ini
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Didukung dokter spesialis berpengalaman, berdedikasi tinggi, dan diperbarui otomatis sesuai jadwal harian.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('jadwal')}
              className="bg-[#000b21] hover:bg-[#0d2240] text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition-all cursor-pointer"
            >
              <span>Semua Jadwal Dokter</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...doctors]
              .sort((a, b) => {
                const rank = { practicing_now: 0, upcoming_today: 1, scheduled_day: 2, finished_today: 3, off_today: 4, full: 5 };
                return rank[getDoctorAvailability(a, 'Semua', now).state] - rank[getDoctorAvailability(b, 'Semua', now).state];
              })
              .slice(0, 3)
              .map((doc) => {
                const avail = getDoctorAvailability(doc, 'Semua', now);
                return (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 bg-slate-100 flex items-center justify-center overflow-hidden">
                    <DoctorCardImage doc={doc} />
                    <div className="absolute top-3 right-3">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm inline-flex items-center gap-1.5 ${avail.badgeClass}`}>
                        {avail.dotClass && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${avail.dotClass}`} />}
                        <span>{avail.label}</span>
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <h4 className="font-extrabold text-sm text-[#000b21] leading-snug">
                      {doc.name}
                    </h4>
                    <p className="text-xs font-semibold text-amber-800 mt-0.5">
                      {doc.specialty}
                    </p>
                    <p className="text-[11px] font-medium text-emerald-700 mt-0.5">
                      {avail.detailLabel}
                    </p>

                    <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-[11px] text-slate-600">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-slate-400 shrink-0">Hari Praktik:</span>
                        <div className="flex flex-wrap justify-end gap-1">
                          {doc.days.map((day) => (
                            <span
                              key={day}
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                                day === avail.todayName
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                            >
                              {day}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400 shrink-0">Jam Praktik:</span>
                        <span className="font-semibold text-slate-800 text-right">{avail.dayTimeText || doc.time}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400 shrink-0">Ruangan:</span>
                        <span className="font-semibold text-slate-800 text-right">{doc.room}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    onClick={onOpenQueue}
                    className="w-full py-2.5 bg-[#000b21] hover:bg-[#0d2240] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <CalendarCheck className="w-4 h-4 text-amber-400" />
                    <span>Booking Antrean Online</span>
                  </button>
                </div>
              </div>
                );
              })}
          </div>
        </div>
      </section>

      <NewsSection news={news} onNavigate={onNavigate} />

      {/* Lokasi & Navigasi Cepat RS Bhayangkara */}
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow">
          <div className="p-6 sm:p-8 bg-gradient-to-r from-[#000b21] via-[#0d2240] to-[#000b21] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 shrink-0 mt-0.5">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest block">
                  LOKASI & AKSES RUMAH SAKIT
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-white">
                  RS Bhayangkara Lemdiklat POLRI
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Kawasan Lemdiklat POLRI, Jl. Ciputat Raya No.40, Pd. Pinang, Kebayoran Lama, Jakarta Selatan
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 w-full md:w-auto">
              <a
                href="https://maps.app.goo.gl/G4ZVqZzzGf8VDhKz7"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full md:w-auto px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <Navigation className="w-4 h-4" />
                <span>Buka Google Maps</span>
              </a>
            </div>
          </div>

          <div className="h-72 sm:h-80 w-full relative bg-slate-100">
            <iframe
              title="Peta Interaktif RS Bhayangkara Lemdiklat Polri"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3965.825755483084!2d106.76845027402612!3d-6.286621061531915!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x329cb155bb8ffb8d%3A0xa22c77e62a35b3bc!2sRumah%20Sakit%20Bhayangkara%20Lemdiklat%20Polri!5e0!3m2!1sid!2sid!4v1791787114346!5m2!1sid!2sid"
              className="w-full h-full border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>
      </section>

      {/* Insurance & Institutional Partners */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 text-center">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-4">
          MELAYANI DENGAN PENUH DEDIKASI KEPADA SELURUH MITRA
        </span>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-center gap-8 md:gap-14">
          <div className="font-black text-slate-800 text-lg tracking-tight">BPJS KESEHATAN</div>
          <div className="font-black text-slate-800 text-lg tracking-tight">BIDDOKKES POLRI</div>
          <div className="font-black text-slate-800 text-lg tracking-tight">PT ASABRI (PERSERO)</div>
          <div className="font-black text-slate-800 text-lg tracking-tight">MANDIRI INHEALTH</div>
          <div className="font-black text-slate-800 text-lg tracking-tight">JASA RAHARJA</div>
        </div>
      </section>
    </div>
  );
};

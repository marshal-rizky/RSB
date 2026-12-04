import React, { useState, useEffect } from 'react';
import { DOCTORS, SCHEDULE_POSTERS, type SchedulePoster } from '../data/mockData';
import { getDoctorImageUrl, getAssetUrl } from '../utils/assetHelper';
import { useContent } from '../utils/content';
import { getDoctorAvailability, getWibNow, useWibClock } from '../utils/scheduleHelper';
import { 
  Search, 
  Clock, 
  Calendar, 
  MapPin, 
  User, 
  CalendarCheck, 
  Shield, 
  Image as ImageIcon, 
  LayoutGrid, 
  X, 
  ZoomIn, 
  Sparkles,
  ChevronDown,
  Filter,
  RotateCcw,
  Stethoscope
} from 'lucide-react';

interface DoctorsViewProps {
  onSelectDoctorForQueue: (doctorId: string) => void;
}

const DoctorAvatar: React.FC<{ doc: (typeof DOCTORS)[0] }> = ({ doc }) => {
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

  return (
    <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-slate-100 border-2 border-slate-200 shadow-xs shrink-0 flex items-center justify-center">
      {attempt >= 5 ? (
        <div className="w-full h-full bg-gradient-to-br from-[#0d2240] to-[#000b21] flex flex-col items-center justify-center text-white p-1 select-none">
          <User className="w-6 h-6 text-amber-400 mb-0.5" />
          <span className="text-[11px] font-black tracking-wider text-amber-300">{initials}</span>
        </div>
      ) : (
        <img
          src={currentSrc}
          alt={doc.name}
          loading="lazy"
          className="w-full h-full object-cover object-top"
          onError={handleImageError}
        />
      )}
    </div>
  );
};

export const DoctorsView: React.FC<DoctorsViewProps> = ({ onSelectDoctorForQueue }) => {
  const doctors = useContent('doctors', DOCTORS);
  const now = useWibClock(60000);
  const wibInfo = getWibNow(now);
  const [viewMode, setViewMode] = useState<'katalog' | 'poster'>('katalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('Semua');
  const [selectedDay, setSelectedDay] = useState('Semua');
  const [onlyAvailableToday, setOnlyAvailableToday] = useState(false);
  const [posterFilter, setPosterFilter] = useState<string>('Semua');
  const [activePosterModal, setActivePosterModal] = useState<SchedulePoster | null>(null);

  const days = [
    { label: 'Semua Hari (Senin - Sabtu)', value: 'Semua' },
    { label: 'Hari Senin', value: 'Senin' },
    { label: 'Hari Selasa', value: 'Selasa' },
    { label: 'Hari Rabu', value: 'Rabu' },
    { label: 'Hari Kamis', value: 'Kamis' },
    { label: 'Hari Jumat', value: 'Jumat' },
    { label: 'Hari Sabtu', value: 'Sabtu' },
  ];

  const specialties = [
    { label: 'Semua Poliklinik & Spesialis', value: 'Semua' },
    { label: 'Poli Penyakit Dalam (One Stop Service)', value: 'Penyakit Dalam' },
    { label: 'Poli Gigi & Bedah Mulut', value: 'Gigi' },
    { label: 'Poli Jantung & Pembuluh Darah', value: 'Jantung' },
    { label: 'Poli Anak (Pediatri)', value: 'Anak' },
    { label: 'Poli Bedah Umum', value: 'Bedah Umum' },
    { label: 'Poli Kebidanan & Kandungan (Obgyn)', value: 'Kebidanan & Kandungan' },
    { label: 'Poli Paru (Pulmonologi)', value: 'Paru' },
    { label: 'Poli Mata (Oftalmologi)', value: 'Mata' },
    { label: 'Poli Ortopedi & Traumatologi', value: 'Ortopedi' },
    { label: 'Poli Neurologi (Saraf)', value: 'Neurologi' },
    { label: 'Poli Kulit & Kelamin (Dermatologi)', value: 'Kulit & Kelamin' },
    { label: 'Poli THT-KL (Telinga Hidung Tenggorok)', value: 'THT-KL' },
    { label: 'Poli Urologi', value: 'Urologi' },
    { label: 'Poli Kedokteran Fisik & Rehabilitasi', value: 'Rehabilitasi' },
    { label: 'Poli Kedokteran Jiwa (Psikiatri)', value: 'Jiwa' },
    { label: 'Layanan Psikologi Klinis', value: 'Psikologi' },
  ];

  const todayAvailableCount = doctors.filter((d) => getDoctorAvailability(d, 'Semua', now).isAvailableToday).length;
  const practicingNowCount = doctors.filter((d) => getDoctorAvailability(d, 'Semua', now).state === 'practicing_now').length;

  // Filtering doctors
  const filteredDoctors = doctors.filter((doc) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = 
      !query ||
      doc.name.toLowerCase().includes(query) ||
      doc.specialty.toLowerCase().includes(query) ||
      (doc.subSpecialty && doc.subSpecialty.toLowerCase().includes(query)) ||
      doc.room.toLowerCase().includes(query);

    const matchesSpecialty = 
      selectedSpecialty === 'Semua' || 
      doc.specialty.toLowerCase().includes(selectedSpecialty.toLowerCase());

    const matchesDay = 
      selectedDay === 'Semua' || 
      doc.days.includes(selectedDay);

    const matchesAvailableToday =
      !onlyAvailableToday ||
      getDoctorAvailability(doc, 'Semua', now).isAvailableToday;

    return matchesSearch && matchesSpecialty && matchesDay && matchesAvailableToday;
  }).sort((a, b) => {
    const rank = { practicing_now: 0, upcoming_today: 1, scheduled_day: 2, finished_today: 3, off_today: 4, full: 5 };
    const availA = getDoctorAvailability(a, selectedDay, now);
    const availB = getDoctorAvailability(b, selectedDay, now);
    return rank[availA.state] - rank[availB.state];
  });

  // Filtering posters
  const filteredPosters = SCHEDULE_POSTERS.filter((poster) => {
    if (posterFilter === 'Semua') return true;
    return poster.day === posterFilter || poster.category === posterFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-10">
      {/* Header Banner */}
      <div className="bg-[#000b21] rounded-3xl p-8 md:p-12 text-white relative overflow-hidden border border-[#0d2240]">
        <div className="max-w-3xl relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#0d2240] px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-400">
            <Shield className="w-3.5 h-3.5" />
            <span>JADWAL RESMI PRAKTIK DOKTER SPESIALIS</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Jadwal Praktik Dokter RS Bhayangkara Lemdiklat POLRI
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Didukung dokter spesialis dan konsultan berpengalaman. Nikmati layanan unggulan <span className="text-amber-400 font-bold">One Stop Service</span> bagi Pasien Penyakit Dalam dan Bedah Mulut tanpa antrian.
          </p>

          {/* View Mode Toggle Tabs */}
          <div className="pt-2 flex flex-wrap gap-2.5">
            <button
              onClick={() => setViewMode('katalog')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                viewMode === 'katalog'
                  ? 'bg-amber-500 text-[#000b21] shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Daftar Dokter Interaktif ({doctors.length} Dokter)</span>
            </button>

            <button
              onClick={() => setViewMode('poster')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                viewMode === 'poster'
                  ? 'bg-amber-500 text-[#000b21] shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Poster Flyer Resmi Rumah Sakit ({SCHEDULE_POSTERS.length} Poster)</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIEW MODE 1: INTERACTIVE CATALOG */}
      {viewMode === 'katalog' && (
        <div className="space-y-6">
          {/* Live Daily Schedule Status Bar */}
          <div className="bg-gradient-to-r from-[#eff4ff] via-white to-emerald-50/60 p-4 sm:p-5 rounded-2xl border border-blue-200/80 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#000b21] text-amber-400 flex items-center justify-center shrink-0 shadow-xs">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-[#000b21] uppercase tracking-wider">
                    Status Jadwal Real-Time: Hari {wibInfo.dayName}, {wibInfo.dateFormatted}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    {wibInfo.timeFormatted}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Terdapat <strong className="text-emerald-700">{todayAvailableCount} dokter tersedia hari ini</strong>
                  {practicingNowCount > 0 && (
                    <> (<strong className="text-emerald-800">{practicingNowCount} sedang praktik saat ini</strong>)</>
                  )}
                  . Label ketersediaan diperbarui otomatis setiap hari sesuai jadwal praktik masing-masing dokter.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setOnlyAvailableToday(false);
                  setSelectedDay('Semua');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  !onlyAvailableToday && selectedDay === 'Semua'
                    ? 'bg-[#000b21] text-white border-[#000b21] shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Semua Jadwal ({doctors.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setOnlyAvailableToday((prev) => !prev);
                  setSelectedDay('Semua');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 border ${
                  onlyAvailableToday
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${onlyAvailableToday ? 'bg-white' : 'bg-emerald-500'}`} />
                <span>Tersedia Hari {wibInfo.dayName} ({todayAvailableCount})</span>
              </button>
            </div>
          </div>

          {/* Filter Bar Dropdowns */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                  <Filter className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#000b21]">Pencarian &amp; Filter Jadwal Praktik</h3>
                  <p className="text-[11px] text-slate-500">Pilih hari dan poliklinik dari dropdown di bawah untuk menemukan dokter dengan cepat</p>
                </div>
              </div>

              {(selectedSpecialty !== 'Semua' || selectedDay !== 'Semua' || searchQuery || onlyAvailableToday) && (
                <button
                  onClick={() => {
                    setSelectedSpecialty('Semua');
                    setSelectedDay('Semua');
                    setSearchQuery('');
                    setOnlyAvailableToday(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 transition-all self-start sm:self-auto cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filter</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4">
              {/* 1. Search Field */}
              <div className="md:col-span-4 flex flex-col justify-end">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Cari Dokter / Layanan
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Nama dokter, subspesialisasi..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-9 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0d2240] focus:border-transparent transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      title="Hapus pencarian"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* 2. Hari Filter Dropdown */}
              <div className="md:col-span-4 flex flex-col justify-end">
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pilih Hari Praktik</span>
                  </span>
                  {selectedDay !== 'Semua' && (
                    <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                      Aktif: {selectedDay}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <select
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value)}
                    className="w-full appearance-none pl-3.5 pr-10 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0d2240] focus:border-transparent transition-all cursor-pointer shadow-2xs"
                  >
                    {days.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* 3. Poliklinik / Spesialis Dropdown */}
              <div className="md:col-span-4 flex flex-col justify-end">
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pilih Poliklinik / Spesialis</span>
                  </span>
                  {selectedSpecialty !== 'Semua' && (
                    <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 truncate max-w-[110px]">
                      {selectedSpecialty}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <select
                    value={selectedSpecialty}
                    onChange={(e) => setSelectedSpecialty(e.target.value)}
                    className="w-full appearance-none pl-3.5 pr-10 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0d2240] focus:border-transparent transition-all cursor-pointer shadow-2xs"
                  >
                    {specialties.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Active filter badges indicator */}
            {(selectedSpecialty !== 'Semua' || selectedDay !== 'Semua' || searchQuery) && (
              <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-500 font-medium text-[11px]">Filter aktif:</span>
                {selectedDay !== 'Semua' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-semibold text-[11px]">
                    Hari: {selectedDay}
                    <button
                      onClick={() => setSelectedDay('Semua')}
                      className="hover:text-amber-600 cursor-pointer ml-0.5"
                      title="Hapus filter hari"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedSpecialty !== 'Semua' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0d2240]/10 text-[#0d2240] border border-[#0d2240]/20 font-semibold text-[11px]">
                    Poli: {selectedSpecialty}
                    <button
                      onClick={() => setSelectedSpecialty('Semua')}
                      className="hover:text-red-600 cursor-pointer ml-0.5"
                      title="Hapus filter poli"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {searchQuery && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-[11px]">
                    Cari: "{searchQuery}"
                    <button
                      onClick={() => setSearchQuery('')}
                      className="hover:text-red-600 cursor-pointer ml-0.5"
                      title="Hapus filter pencarian"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Results Summary */}
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>
              Menampilkan <strong className="text-[#000b21]">{filteredDoctors.length}</strong> dokter spesialis praktik
              {selectedDay !== 'Semua' && ` • Hari ${selectedDay}`}
              {selectedSpecialty !== 'Semua' && ` • Poli ${selectedSpecialty}`}
            </span>
            {(selectedSpecialty !== 'Semua' || selectedDay !== 'Semua' || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedSpecialty('Semua');
                  setSelectedDay('Semua');
                  setSearchQuery('');
                }}
                className="text-amber-800 hover:text-amber-900 hover:underline font-bold cursor-pointer inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>

          {/* Doctors Grid */}
          {filteredDoctors.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 space-y-3">
              <User className="w-12 h-12 mx-auto text-slate-300" />
              <p className="font-semibold text-base text-slate-700">Tidak ada jadwal dokter yang cocok dengan filter yang dipilih.</p>
              <p className="text-xs text-slate-400">Silakan ubah pilihan hari atau poliklinik dari dropdown filter di atas.</p>
              <button
                onClick={() => {
                  setSelectedSpecialty('Semua');
                  setSelectedDay('Semua');
                  setSearchQuery('');
                  setOnlyAvailableToday(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#000b21] text-white text-xs font-bold rounded-xl hover:bg-[#0d2240] transition-colors cursor-pointer mt-2"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>Reset Semua Filter</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doc) => {
                const isOneStop = doc.subSpecialty?.includes('One Stop Service');
                const avail = getDoctorAvailability(doc, selectedDay, now);
                return (
                  <div
                    key={doc.id}
                    className={`bg-white rounded-2xl border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                      avail.isAvailableToday || avail.state === 'scheduled_day'
                        ? 'border-emerald-200/90 ring-1 ring-emerald-500/10'
                        : 'border-slate-200'
                    }`}
                  >
                    <div>
                      {/* Top Header Card with Authentic Photo */}
                      <div className="p-5 pb-3.5">
                        {/* Status & Service Badges Row */}
                        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3">
                          <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 ${avail.badgeClass}`}>
                            {avail.dotClass && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${avail.dotClass}`} />}
                            <span>{avail.label}</span>
                          </span>

                          {isOneStop && (
                            <span className="text-[9px] font-black bg-amber-500 text-[#000b21] px-2 py-0.5 rounded-md flex items-center gap-1 shadow-2xs whitespace-nowrap">
                              <Sparkles className="w-2.5 h-2.5 shrink-0" />
                              ONE STOP SERVICE
                            </span>
                          )}
                        </div>

                        <div className="flex items-start gap-3.5 mb-3">
                          {/* Doctor Authentic Avatar */}
                          <DoctorAvatar doc={doc} />

                          <div className="flex-1 min-w-0">
                            <h3 className="font-black text-sm sm:text-base text-[#000b21] leading-snug">
                              {doc.name}
                            </h3>
                            <p className="text-xs font-bold text-amber-800 mt-1">
                              {doc.specialty}
                            </p>
                            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                              {avail.detailLabel}
                            </p>
                          </div>
                        </div>

                        {doc.subSpecialty && (
                          <p className="text-[11px] text-slate-500 font-medium leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100 mb-1 line-clamp-2">
                            {doc.subSpecialty}
                          </p>
                        )}
                      </div>

                      {/* Schedule Box */}
                      <div className="px-5 py-3.5 bg-[#f8f9ff] border-y border-slate-100 space-y-2.5 text-xs text-slate-700">
                        <div className="flex items-start gap-2">
                          <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-1" />
                          <div className="flex-1 min-w-0">
                            <span className="text-slate-400 text-[10px] block mb-1">
                              Hari Praktik (Hari {avail.activeDayName} ditandai hijau):
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {doc.days.map((day) => {
                                const isActiveDay = day === avail.activeDayName;
                                return (
                                  <span
                                    key={day}
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                                      isActiveDay
                                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                                        : 'bg-white text-slate-700 border-slate-200'
                                    }`}
                                  >
                                    {day}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 pt-0.5">
                          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <span className="text-slate-400 text-[10px] block">Jam Praktik:</span>
                            {avail.dayTimeText && avail.dayTimeText !== doc.time && (
                              <span className="font-extrabold text-emerald-700 block text-[11px]">
                                Hari {avail.activeDayName}: {avail.dayTimeText}
                              </span>
                            )}
                            <span className="font-bold text-slate-900 block leading-snug">{doc.time}</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 pt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="text-slate-400 text-[10px] block">Lokasi Ruangan:</span>
                            <span className="font-medium text-slate-800">{doc.room}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action */}
                    <div className="p-5 pt-3">
                      <button
                        onClick={() => onSelectDoctorForQueue(doc.id)}
                        className="w-full py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer bg-[#000b21] hover:bg-[#0d2240] text-white shadow-xs"
                      >
                        <CalendarCheck className="w-4 h-4 text-amber-400" />
                        <span>Daftar Antrean Praktik Dokter</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 2: POSTER FLYER RESMI */}
      {viewMode === 'poster' && (
        <div className="space-y-6">
          {/* Sub Filter */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
            <div className="flex flex-wrap gap-2">
              {(['Semua', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const).map((day) => (
                <button
                  key={day}
                  onClick={() => setPosterFilter(day)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    posterFilter === day
                      ? 'bg-[#000b21] text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {day === 'Semua' ? 'Semua Hari (Senin - Sabtu)' : `Hari ${day}`}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500 hidden sm:inline">
              Klik gambar untuk melihat resolusi penuh (Update: 11 November 2026)
            </span>
          </div>

          {/* Posters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosters.map((poster) => (
              <div
                key={poster.id}
                onClick={() => setActivePosterModal(poster)}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div className="relative aspect-[3/4] bg-slate-100 overflow-hidden">
                  <img
                    src={getAssetUrl(poster.image)}
                    alt={poster.title}
                    className="w-full h-full object-contain bg-white group-hover:scale-[1.02] transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-[#000b21]/90 text-white px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-md">
                      <ZoomIn className="w-4 h-4 text-amber-400" />
                      Perbesar Poster
                    </span>
                  </div>
                  {poster.day && (
                    <div className="absolute top-3 left-3 bg-[#000b21]/80 backdrop-blur-md text-amber-400 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow border border-amber-400/30">
                      HARI {poster.day.toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h4 className="font-extrabold text-xs text-[#000b21] group-hover:text-amber-800 transition-colors line-clamp-1">
                    {poster.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                    {poster.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Modal for Poster Zoom */}
      {activePosterModal && (
        <div 
          onClick={() => setActivePosterModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95"
          >
            <div className="p-4 bg-[#000b21] text-white flex items-center justify-between border-b border-[#0d2240]">
              <div>
                <h3 className="font-extrabold text-sm text-white">{activePosterModal.title}</h3>
                <p className="text-[11px] text-amber-400">{activePosterModal.description}</p>
              </div>
              <button
                onClick={() => setActivePosterModal(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-950 flex items-center justify-center">
              <img
                src={getAssetUrl(activePosterModal.image)}
                alt={activePosterModal.title}
                className="max-h-[75vh] w-auto object-contain rounded-lg shadow-lg"
              />
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500">RS Bhayangkara Lemdiklat POLRI</span>
              <a
                href={getAssetUrl(activePosterModal.image)}
                target="_blank"
                rel="noreferrer"
                download
                className="text-[#0d2240] hover:underline font-bold"
              >
                Buka di Tab Baru / Unduh &rarr;
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

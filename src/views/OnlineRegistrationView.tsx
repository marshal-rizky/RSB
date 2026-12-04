import React, { useState } from 'react';
import { 
  Smartphone, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  PhoneCall, 
  QrCode, 
  Download, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  FileCheck2, 
  Hospital, 
  Navigation, 
  ChevronRight, 
  Info, 
  X 
} from 'lucide-react';

interface OnlineRegistrationViewProps {
  onOpenEmergency: () => void;
}

export const OnlineRegistrationView: React.FC<OnlineRegistrationViewProps> = ({ onOpenEmergency }) => {
  const [showDesktopModal, setShowDesktopModal] = useState(false);
  const [activeStep, setActiveStep] = useState(1);

  // Official BPJS Mobile JKN store links & schema
  const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=app.bpjs.mobile';
  const APP_STORE_URL = 'https://apps.apple.com/id/app/mobile-jkn/id1237601115';
  const BPJS_PORTAL_URL = 'https://bpjs-kesehatan.go.id/';
  const HOSPITAL_PHONE = '0217233330';
  const HOSPITAL_PHONE_DISPLAY = '(021) 723-3330';
  const EMERGENCY_PHONE_DISPLAY = '(021) 723-3333';

  // Handler for primary CTA button
  const handleMobileJKNReservation = () => {
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    const isAndroid = /android/i.test(userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream;

    if (isAndroid) {
      // Android Intent with automatic Play Store fallback
      const intentUrl = 'intent://#Intent;scheme=mobilejkn;package=app.bpjs.mobile;end';
      const fallbackUrl = PLAY_STORE_URL;
      
      const startTime = Date.now();
      window.location.href = intentUrl;

      setTimeout(() => {
        // If still in the same browser window after 1.8 seconds, redirect to Play Store
        if (Date.now() - startTime < 2200) {
          window.location.href = fallbackUrl;
        }
      }, 1800);
    } else if (isIOS) {
      // iOS URL Scheme with App Store fallback
      const appScheme = 'mobilejkn://';
      const fallbackUrl = APP_STORE_URL;

      const startTime = Date.now();
      window.location.href = appScheme;

      setTimeout(() => {
        if (Date.now() - startTime < 2200) {
          window.location.href = fallbackUrl;
        }
      }, 1800);
    } else {
      // Desktop: Open interactive QR code & multi-device launcher modal
      setShowDesktopModal(true);
    }
  };

  const steps = [
    {
      number: 1,
      title: 'Buka Aplikasi Mobile JKN',
      description: 'Pasien membuka aplikasi Mobile JKN di smartphone dan masuk menggunakan akun yang telah terdaftar.',
      icon: Smartphone,
      badge: 'Langkah Awal',
      details: 'Gunakan nomor kartu JKN/NIK dan kata sandi yang telah Anda daftarkan pada akun Mobile JKN.'
    },
    {
      number: 2,
      title: 'Pilih Menu Pendaftaran Pelayanan',
      description: 'Pilih menu pendaftaran pelayanan atau antrean yang tersedia untuk memulai proses pendaftaran berobat.',
      icon: Calendar,
      badge: 'Menu Utama',
      details: 'Pilih icon "Pendaftaran Pelayanan (Antrean)" pada halaman utama beranda Mobile JKN.'
    },
    {
      number: 3,
      title: 'Pilih Peserta dan Fasilitas Kesehatan',
      description: 'Pilih peserta yang akan berobat, kemudian pilih fasilitas kesehatan dan poli tujuan sesuai ketentuan serta layanan yang tersedia.',
      icon: Hospital,
      badge: 'Faskes Rujukan',
      details: 'Pilih peserta keluarga dan tentukan Faskes Rujukan Tingkat Lanjut: RS Bhayangkara Lemdiklat Polri beserta poliklinik tujuan.'
    },
    {
      number: 4,
      title: 'Tentukan Jadwal Kunjungan',
      description: 'Pilih tanggal kunjungan, dokter, atau jadwal pelayanan yang tersedia, kemudian ikuti petunjuk di aplikasi.',
      icon: Clock,
      badge: 'Pilih Jadwal',
      details: 'Sesuaikan dengan ketersediaan kuota dokter spesialis pada tanggal yang Anda kehendaki.'
    },
    {
      number: 5,
      title: 'Konfirmasi Pendaftaran',
      description: 'Periksa kembali informasi kunjungan, lalu selesaikan proses pendaftaran. Simpan nomor antrean atau bukti pendaftaran yang ditampilkan.',
      icon: FileCheck2,
      badge: 'Bukti Antrean',
      details: 'Tangkapan layar (screenshot) atau simpan nomor booking antrean yang tertera sebagai bukti reservasi resmi.'
    },
    {
      number: 6,
      title: 'Datang ke Rumah Sakit',
      description: 'Datang ke RS Bhayangkara Lemdiklat Polri sesuai jadwal dengan membawa identitas dan dokumen yang diperlukan.',
      icon: Navigation,
      badge: 'Kunjungan',
      details: 'Hadir 30–60 menit sebelum sesi praktik dokter dimulai dengan membawa KTP, Kartu JKN, dan rujukan (bila ada).'
    },
    {
      number: 7,
      title: 'Verifikasi dan Mendapatkan Pelayanan',
      description: 'Petugas melakukan verifikasi kepesertaan dan pendaftaran sesuai prosedur rumah sakit. Selanjutnya, pasien mengikuti arahan petugas dan menunggu antrean pelayanan.',
      icon: ShieldCheck,
      badge: 'Pelayanan Medis',
      details: 'Petugas loket RS Bhayangkara Lemdiklat Polri memvalidasi antrean Anda untuk langsung diarahkan ke poliklinik.'
    }
  ];

  return (
    <div className="space-y-12 pb-16">
      {/* 1. Header & Hero Section */}
      <section className="relative bg-gradient-to-br from-[#000b21] via-[#0d2240] to-[#051429] text-white pt-12 pb-20 px-4 md:px-8 overflow-hidden">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#cbdbf5_1px,transparent_1px)] [background-size:16px_16px]"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Heading, Subtitle & Main CTA */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-[#1e3a8a]/50 border border-blue-400/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-200">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Fasilitas Kesehatan: RS Bhayangkara Lemdiklat Polri</span>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
                  Pendaftaran Berobat <span className="text-amber-400">Online</span>
                </h1>
                <p className="text-base sm:text-lg text-slate-300 font-medium mt-3 leading-relaxed max-w-2xl">
                  Daftar lebih mudah dan praktis melalui aplikasi <strong className="text-white font-bold">Mobile JKN</strong>.
                </p>
              </div>

              {/* B. Tombol Reservasi Utama (CTA) */}
              <div className="p-6 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 space-y-4 max-w-xl">
                <button
                  id="btn-reservasi-mobile-jkn"
                  onClick={handleMobileJKNReservation}
                  className="w-full group bg-gradient-to-r from-red-600 via-red-700 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-black text-base sm:text-lg px-6 py-4 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 cursor-pointer border border-red-500/30 active:scale-[0.99]"
                >
                  <Smartphone className="w-6 h-6 text-amber-300 group-hover:scale-110 transition-transform" />
                  <span>Reservasi melalui Mobile JKN</span>
                  <ExternalLink className="w-5 h-5 text-white/80 group-hover:translate-x-1 transition-transform" />
                </button>

                <p className="text-xs sm:text-sm text-slate-300 text-center font-medium leading-relaxed">
                  Lanjutkan pendaftaran melalui aplikasi Mobile JKN untuk memilih jadwal dan layanan yang tersedia.
                </p>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    Kanal Resmi BPJS Kesehatan
                  </span>
                  <span>Tersedia di Android & iOS</span>
                </div>
              </div>

              {/* Important Patient Notice */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs leading-relaxed max-w-xl flex items-start gap-3">
                <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-amber-300 font-bold">Penting:</strong> Tombol ini berfungsi untuk membuka atau mengarahkan ke aplikasi Mobile JKN, bukan melakukan reservasi otomatis tanpa tindakan pasien. Pemilihan poli, jadwal, dan konfirmasi pendaftaran tetap dilakukan di aplikasi.
                </p>
              </div>
            </div>

            {/* Right Column: Smartphone UI Mockup */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[320px] sm:max-w-[340px]">
                {/* Smartphone Device Shell */}
                <div className="relative rounded-[40px] border-[8px] border-slate-800 bg-[#000b21] p-3 shadow-2xl overflow-hidden ring-1 ring-white/10">
                  {/* Speaker & Camera Notch */}
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-900 rounded-full z-20 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-slate-950 border border-slate-800 mr-2"></div>
                    <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
                  </div>

                  {/* Smartphone Screen Content */}
                  <div className="rounded-[30px] bg-slate-900 p-4 pt-6 space-y-4 text-slate-100 text-xs border border-slate-800">
                    {/* App Header */}
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 pt-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center font-black text-white text-xs">
                          JKN
                        </div>
                        <div>
                          <p className="font-extrabold text-white text-[11px] leading-tight">Mobile JKN</p>
                          <p className="text-[9px] text-emerald-400 font-semibold">BPJS Kesehatan RI</p>
                        </div>
                      </div>
                      <span className="text-[9px] bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                        Online
                      </span>
                    </div>

                    {/* Faskes Banner */}
                    <div className="p-3 rounded-xl bg-gradient-to-r from-[#0d2240] to-[#1e3a8a] border border-blue-400/30">
                      <p className="text-[9px] font-bold text-amber-400 uppercase tracking-wider">Faskes Rujukan Lanjutan</p>
                      <h4 className="font-black text-white text-xs mt-0.5">RS Bhayangkara Lemdiklat Polri</h4>
                      <p className="text-[10px] text-blue-200 mt-1">Kawasan Lemdiklat POLRI, Jakarta Selatan</p>
                    </div>

                    {/* App Menu Mock Items */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2.5 rounded-xl bg-slate-800/90 border border-emerald-500/40 text-center space-y-1 ring-1 ring-emerald-500/30">
                        <div className="w-7 h-7 mx-auto rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <p className="font-extrabold text-[10px] text-white">Pendaftaran Pelayanan</p>
                        <p className="text-[8px] text-slate-400 leading-tight">Ambil Antrean Faskes</p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center space-y-1">
                        <div className="w-7 h-7 mx-auto rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
                          <Clock className="w-4 h-4" />
                        </div>
                        <p className="font-extrabold text-[10px] text-white">Jadwal Praktik</p>
                        <p className="text-[8px] text-slate-400 leading-tight">47 Dokter Spesialis</p>
                      </div>
                    </div>

                    {/* Sample Ticket Preview */}
                    <div className="p-3 rounded-xl bg-slate-800/70 border border-dashed border-slate-700 space-y-2">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-400">Status Pendaftaran</span>
                        <span className="font-bold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Terverifikasi
                        </span>
                      </div>
                      <div className="bg-slate-900 p-2 rounded-lg text-center">
                        <p className="text-[9px] text-slate-400">Nomor Antrean Poli</p>
                        <p className="text-base font-black text-amber-400 tracking-wider">A-024</p>
                      </div>
                    </div>

                    <button
                      onClick={handleMobileJKNReservation}
                      className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      Buka di Smartphone
                    </button>
                  </div>
                </div>

                {/* Floating Decorative Badges */}
                <div className="absolute -bottom-4 -left-6 bg-white text-slate-900 p-3 rounded-2xl shadow-xl border border-slate-200 hidden sm:flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-[#000b21]">Tanpa Antre Loket</p>
                    <p className="text-[10px] text-slate-500">Praktis & Terjadwal</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Rekomendasi Alur Tombol Reservasi (Visual Process Map) */}
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-slate-200 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-3 py-1 rounded-full">
              Diagram Mekanisme Sistem
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#000b21] mt-2">
              Rekomendasi Alur Tombol Reservasi
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Alur kerja terintegrasi dari website RS Bhayangkara Lemdiklat Polri menuju aplikasi Mobile JKN
            </p>
          </div>

          {/* Interactive Flowchart Diagram Matching User's Specification */}
          <div className="max-w-3xl mx-auto space-y-4">
            {/* Box 1: Website RS */}
            <div className="p-5 rounded-2xl bg-[#f8f9ff] border-2 border-slate-300 text-center shadow-xs">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-blue-100 text-blue-900 mb-2">
                <Hospital className="w-5 h-5" />
              </div>
              <h3 className="font-black text-base text-[#000b21]">Website RS Bhayangkara Lemdiklat Polri</h3>
              <p className="text-xs text-slate-600 mt-0.5">Pasien membaca alur dan panduan pendaftaran berobat</p>
            </div>

            {/* Down Arrow 1 */}
            <div className="flex justify-center text-red-600">
              <span className="text-xl font-black animate-bounce">↓</span>
            </div>

            {/* Box 2: Tombol CTA Utama */}
            <div 
              onClick={handleMobileJKNReservation}
              className="p-5 rounded-2xl bg-gradient-to-r from-red-600 to-red-800 text-white text-center shadow-md cursor-pointer hover:from-red-500 hover:to-red-700 transition-all border border-red-500"
            >
              <h3 className="font-black text-base sm:text-lg flex items-center justify-center gap-2">
                <Smartphone className="w-5 h-5" />
                Reservasi melalui Mobile JKN
              </h3>
              <p className="text-xs text-red-100 mt-0.5">Tombol CTA Utama untuk meluncurkan aplikasi</p>
            </div>

            {/* Down Arrow 2 */}
            <div className="flex justify-center text-red-600">
              <span className="text-xl font-black animate-bounce">↓</span>
            </div>

            {/* Box 3: Dua Kemungkinan Kondisi Perangkat */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-center">
                <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 mb-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-700" />
                </div>
                <h4 className="font-black text-sm text-emerald-950">Aplikasi Terpasang</h4>
                <p className="text-xs text-emerald-800 mt-0.5 font-medium">Coba buka aplikasi Mobile JKN langsung via deep link</p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-center">
                <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-100 text-amber-800 mb-1.5">
                  <Download className="w-4 h-4 text-amber-700" />
                </div>
                <h4 className="font-black text-sm text-amber-950">Aplikasi Belum Tersedia</h4>
                <p className="text-xs text-amber-800 mt-0.5 font-medium">Arahkan ke unduhan resmi di Google Play Store atau App Store</p>
              </div>
            </div>

            {/* Down Arrow 3 */}
            <div className="flex justify-center text-red-600">
              <span className="text-xl font-black animate-bounce">↓</span>
            </div>

            {/* Box 4: Pasien Menyelesaikan Pendaftaran */}
            <div className="p-5 rounded-2xl bg-white border-2 border-emerald-500 text-center shadow-sm">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 mb-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-black text-base text-[#000b21]">Pasien Menyelesaikan Pendaftaran</h3>
              <p className="text-xs text-slate-600 mt-0.5 font-medium">
                Pilih peserta, poli tujuan, dokter & jadwal, serta konfirmasi antrean di dalam aplikasi Mobile JKN
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Alur Pendaftaran Berobat (Tujuh Tahapan Lengkap) */}
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-3 py-1 rounded-full">
              Langkah Demi Langkah
            </span>
            <span className="text-xs font-bold text-slate-500">7 Tahapan Mudah</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#000b21]">
            Alur Pendaftaran Berobat
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Ikuti petunjuk langkah-langkah berikut untuk melakukan reservasi antrean berobat online ke RS Bhayangkara Lemdiklat Polri.
          </p>
        </div>

        {/* Desktop Step Cards Grid (Large Screen) */}
        <div className="hidden lg:grid grid-cols-7 gap-3">
          {steps.map((st) => {
            const IconComponent = st.icon;
            const isSelected = activeStep === st.number;
            return (
              <div
                key={st.number}
                onClick={() => setActiveStep(st.number)}
                className={`group relative p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected 
                    ? 'bg-[#0d2240] text-white border-[#0d2240] shadow-md ring-2 ring-amber-400' 
                    : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300 hover:shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center ${
                      isSelected ? 'bg-amber-400 text-[#000b21]' : 'bg-slate-100 text-slate-800 group-hover:bg-blue-50'
                    }`}>
                      0{st.number}
                    </span>
                    <IconComponent className={`w-4 h-4 ${isSelected ? 'text-amber-300' : 'text-slate-400 group-hover:text-blue-600'}`} />
                  </div>

                  <h3 className={`font-black text-xs leading-snug line-clamp-2 ${isSelected ? 'text-white' : 'text-[#000b21]'}`}>
                    {st.title}
                  </h3>
                  
                  <p className={`text-[11px] mt-2 line-clamp-4 leading-relaxed ${isSelected ? 'text-slate-200' : 'text-slate-600'}`}>
                    {st.description}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-slate-200/20">
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    isSelected ? 'bg-white/10 text-amber-300' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {st.badge}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Detail Card of Selected Step */}
        <div className="hidden lg:block mt-4 p-5 rounded-2xl bg-gradient-to-r from-[#f8f9ff] to-blue-50 border border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#0d2240] text-amber-400 font-black text-sm flex items-center justify-center shadow-xs">
                0{activeStep}
              </span>
              <div>
                <h4 className="font-black text-sm text-[#000b21]">
                  {steps[activeStep - 1].title}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  {steps[activeStep - 1].details}
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveStep(prev => (prev % 7) + 1)}
              className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-lg border border-slate-200 flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <span>Langkah Selanjutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mobile Vertical Timeline (Smartphone & Tablet) */}
        <div className="lg:hidden space-y-4 relative before:absolute before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200">
          {steps.map((st) => {
            const IconComponent = st.icon;
            return (
              <div key={st.number} className="relative pl-12">
                {/* Timeline Node Pin */}
                <div className="absolute left-0 top-1 w-10 h-10 rounded-xl bg-[#000b21] text-amber-400 border-2 border-white shadow-sm flex items-center justify-center font-black text-xs z-10">
                  0{st.number}
                </div>

                {/* Timeline Card */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      {st.badge}
                    </span>
                    <IconComponent className="w-4 h-4 text-blue-600" />
                  </div>

                  <h3 className="font-extrabold text-sm sm:text-base text-[#000b21]">
                    {st.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {st.description}
                  </p>

                  <div className="p-2.5 rounded-xl bg-slate-50 text-[11px] text-slate-500 border border-slate-100 flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                    <span>{st.details}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Informasi Tambahan: Hal yang Perlu Diperhatikan */}
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="p-6 sm:p-8 rounded-3xl bg-amber-50/70 border-2 border-amber-200 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-[#000b21] flex items-center justify-center font-black shadow-xs">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-lg sm:text-xl text-amber-950">
                Hal yang Perlu Diperhatikan
              </h3>
              <p className="text-xs text-amber-800 font-medium">
                Pedoman penting sebelum dan saat proses pendaftaran pelayanan kesehatan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs sm:text-sm text-amber-950 font-medium">
            <div className="p-4 rounded-2xl bg-white/80 border border-amber-200 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 font-bold text-amber-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Status Kepesertaan JKN</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                Pastikan status kepesertaan JKN aktif sesuai ketentuan layanan dan tidak ada tunggakan iuran.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/80 border border-amber-200 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 font-bold text-amber-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Kesesuaian Poli & Jadwal</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                Pastikan fasilitas kesehatan rujukan, poli tujuan, dan jadwal yang dipilih sesuai dengan kebutuhan medis.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/80 border border-amber-200 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 font-bold text-amber-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Ketersediaan Jadwal Riil</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                Ketersediaan jadwal dan antrean mengikuti informasi langsung yang ditampilkan di aplikasi Mobile JKN.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/80 border border-amber-200 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 font-bold text-amber-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Simpan Bukti Pendaftaran</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                Simpan nomor antrean atau bukti pendaftaran digital untuk keperluan verifikasi oleh petugas rumah sakit.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/80 border border-amber-200 space-y-1.5 shadow-2xs md:col-span-2 lg:col-span-2">
              <div className="flex items-center gap-2 font-bold text-amber-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Bantuan & Kendala Layanan</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                Jika mengalami kendala teknis atau pertanyaan rujukan, segera hubungi petugas informasi atau pendaftaran RS Bhayangkara Lemdiklat Polri.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Footer & Bantuan */}
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="bg-gradient-to-r from-[#000b21] to-[#0d2240] rounded-3xl p-6 sm:p-8 md:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
              Layanan Bantuan Pasien
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              Mengalami kendala saat mendaftar?
            </h3>
            <p className="text-sm text-slate-300 max-w-xl">
              Silakan hubungi petugas informasi RS Bhayangkara Lemdiklat Polri untuk mendapatkan bantuan pendaftaran dan arahan rujukan.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
            <a
              href={`tel:${HOSPITAL_PHONE}`}
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-[#000b21] font-black text-sm px-6 py-3.5 rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Hubungi Petugas: {HOSPITAL_PHONE_DISPLAY}</span>
            </a>

            <button
              onClick={onOpenEmergency}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm px-5 py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Hotline IGD: {EMERGENCY_PHONE_DISPLAY}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Desktop Launcher Modal */}
      {showDesktopModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-scale-up space-y-6">
            <button
              onClick={() => setShowDesktopModal(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Tutup modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="font-black text-xl text-[#000b21]">
                Akses Mobile JKN di Smartphone
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pendaftaran antrean dan reservasi poli di <strong>RS Bhayangkara Lemdiklat Polri</strong> dilakukan langsung melalui aplikasi resmi Mobile JKN di smartphone Anda.
              </p>
            </div>

            {/* QR Code Card to scan with camera */}
            <div className="p-4 rounded-2xl bg-[#f8f9ff] border-2 border-dashed border-slate-300 text-center space-y-2">
              <div className="w-32 h-32 mx-auto bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex items-center justify-center">
                <QrCode className="w-28 h-28 text-[#000b21]" />
              </div>
              <p className="text-[11px] font-bold text-slate-700">
                Pindai (Scan) QR Code dengan Kamera Smartphone Anda
              </p>
              <p className="text-[10px] text-slate-400">
                Akan langsung membuka tautan resmi aplikasi Mobile JKN
              </p>
            </div>

            {/* Direct Official App Stores */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 text-center">
                Atau Buka Tautan Toko Aplikasi:
              </p>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 flex items-center justify-center gap-2 text-xs font-bold transition-colors border border-slate-200"
                >
                  <Download className="w-4 h-4 text-emerald-600" />
                  <span>Google Play</span>
                </a>

                <a
                  href={APP_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 flex items-center justify-center gap-2 text-xs font-bold transition-colors border border-slate-200"
                >
                  <Download className="w-4 h-4 text-blue-600" />
                  <span>App Store (iOS)</span>
                </a>
              </div>

              <a
                href={BPJS_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl text-center text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Kunjungi Portal Resmi BPJS Kesehatan</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <button
              onClick={() => setShowDesktopModal(false)}
              className="w-full py-3 bg-[#000b21] text-white font-bold text-xs rounded-xl hover:bg-[#0d2240] transition-colors"
            >
              Saya Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

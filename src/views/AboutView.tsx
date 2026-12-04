import React from 'react';
import { Shield, Award, Heart, Landmark, Sparkles, Building2, Target, MapPin, ExternalLink, Navigation, Phone, Clock, Mail } from 'lucide-react';
import { getAssetUrl } from '../utils/assetHelper';

export const AboutView: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-12">
      {/* Banner */}
      <div className="bg-[#000b21] rounded-3xl p-8 md:p-12 text-white relative overflow-hidden border border-[#0d2240]">
        <div className="max-w-3xl relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#0d2240] px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-400">
            <Landmark className="w-4 h-4" />
            <span>PROFIL RESMI INSTITUSI PELAYANAN KESEHATAN POLRI</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            RS Bhayangkara Lemdiklat POLRI
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Pusat pelayanan kesehatan terpercaya dan rujukan kedokteran kepolisian di wilayah Jakarta Selatan. Melayani dengan dedikasi tinggi bagi Pegawai Negeri pada Polri, keluarga, dan seluruh lapisan masyarakat.
          </p>
        </div>
      </div>

      {/* Motto Callout Card */}
      <div className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white rounded-3xl p-8 md:p-10 shadow-lg border border-amber-400/40">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center pr-8 pointer-events-none">
          <Heart className="w-64 h-64 text-white" />
        </div>
        <div className="relative z-10 max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3.5 py-1 rounded-full text-xs font-bold tracking-widest uppercase text-white">
            <Sparkles className="w-3.5 h-3.5" />
            <span>MOTTO PELAYANAN</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight pt-1">
            “Melayani dengan Peduli dan Sepenuh Hati”
          </h2>
          <p className="text-amber-100 text-xs sm:text-sm font-medium pt-1">
            Komitmen tulus seluruh insan medis dan staf Rumah Sakit Bhayangkara Lemdiklat Polri dalam menghadirkan kehangatan, kepedulian tulus, dan kesembuhan bagi setiap pasien.
          </p>
        </div>
      </div>

      {/* Profil & Sambutan Kepala Rumah Sakit (Karumkit) */}
      <div className="bg-gradient-to-br from-[#000b21] via-[#0d2240] to-[#000b21] rounded-3xl border border-amber-500/30 overflow-hidden shadow-xl text-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-10 lg:p-12">
          {/* Foto Karumkit */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative group">
              {/* Outer decorative gold halo */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-amber-500 via-amber-300 to-amber-600 rounded-3xl blur-sm opacity-60 group-hover:opacity-100 transition duration-500"></div>

              <div className="relative rounded-2xl overflow-hidden bg-slate-900 border-2 border-amber-400/50 shadow-2xl w-64 sm:w-72 md:w-80 h-80 sm:h-96 md:h-[420px]">
                <img
                  src={getAssetUrl('/assets/images/evi.jpeg')}
                  alt="Ajun Komisaris Besar Polisi dr. Evi Melva Frida Manurung, M.K.M - Karumkit Bhayangkara Tk. III Lemdiklat Polri"
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    if (!target.src.includes('./')) {
                      target.src = getAssetUrl('assets/images/evi.jpeg');
                    }
                  }}
                />

                {/* Badge di atas foto */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#000b21] via-[#000b21]/80 to-transparent p-4 text-center">
                  <span className="inline-block bg-amber-500/90 text-[#000b21] text-[10px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full shadow">
                    PIMPINAN RUMAH SAKIT
                  </span>
                </div>
              </div>
            </div>

            {/* Label Pangkat & Nama di bawah foto */}
            <div className="mt-5 text-center space-y-1">
              <span className="text-xs font-extrabold text-amber-400 tracking-wider uppercase block">
                Ajun Komisaris Besar Polisi
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                dr. Evi Melva Frida Manurung, M.K.M
              </h3>
              <p className="text-xs text-slate-300 font-semibold">
                Karumkit Bhayangkara Tk. III Lemdiklat Polri
              </p>
            </div>
          </div>

          {/* Pesan & Sambutan Karumkit */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3.5 py-1.5 rounded-full text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>SAMBUTAN KEPALA RUMAH SAKIT</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Mewujudkan Pelayanan Kesehatan Kedokteran Kepolisian yang <span className="text-amber-400">Presisi & Berempati</span>
            </h2>

            <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
              <p>
                <em>"Assalamu’alaikum Warahmatullahi Wabarakatuh, Salam Sejahtera bagi Kita Semua, Om Swastiastu, Namo Buddhaya, Salam Kebajikan."</em>
              </p>
              <p>
                Selamat datang di portal informasi resmi <strong>Rumah Sakit Bhayangkara Tingkat III Lemdiklat POLRI</strong>. Sebagai institusi pelayanan kesehatan di lingkungan Kepolisian Negara Republik Indonesia, kami berdedikasi penuh menyelenggarakan dukungan kedokteran kepolisian yang andal serta pelayanan medis prima bagi Pegawai Negeri pada Polri, keluarga, dan seluruh masyarakat umum.
              </p>
              <p>
                Dengan berlandaskan motto <strong>“Melayani dengan Peduli dan Sepenuh Hati”</strong>, kami terus bertransformasi meningkatkan kualitas fasilitas penunjang, memperluas layanan poliklinik spesialis dengan sistem <em>One Stop Service</em>, serta mengedepankan keramahan dan keselamatan pasien sebagai prioritas tertinggi.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-700/80 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Dokkes Polri Presisi</span>
                  <span className="text-[11px] text-slate-400">Komitmen Integritas & Profesionalisme</span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-xs font-extrabold text-amber-400 uppercase tracking-widest block">
                  AKBP dr. Evi Melva Frida Manurung, M.K.M
                </span>
                <span className="text-[11px] text-slate-400">Kepala RS Bhayangkara Tk. III Lemdiklat Polri</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <span className="text-xs font-extrabold text-amber-700 uppercase tracking-widest">
            TENTANG KAMI
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#000b21] leading-tight">
            Dedikasi Pelayanan Prima dan Dukungan Kesehatan Operasional Polri
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Rumah Sakit Bhayangkara Lemdiklat POLRI mengemban amanah strategis dalam menyelenggarakan dukungan kesehatan optimal bagi tugas operasional kepolisian serta memberikan pelayanan medis paripurna kepada Pegawai Negeri pada Polri (anggota dan ASN), keluarga, serta masyarakat umum di wilayah Jakarta Selatan dan sekitarnya.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Dengan komitmen berkelanjutan, rumah sakit terus meningkatkan fasilitas medis modern, menghadirkan layanan unggulan <em>One Stop Service</em> spesialis, dan memperkuat kompetensi sumber daya manusia yang profesional, modern, dan terpercaya.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <Award className="w-6 h-6 text-amber-600 mb-2" />
              <div className="font-extrabold text-slate-900 text-sm">Akreditasi Paripurna</div>
              <div className="text-xs text-slate-500">Standar KARS Bintang Lima</div>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <Shield className="w-6 h-6 text-blue-900 mb-2" />
              <div className="font-extrabold text-slate-900 text-sm">One Stop Service</div>
              <div className="text-xs text-slate-500">Penyakit Dalam & Bedah Mulut</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl overflow-hidden shadow-xl border-2 border-slate-200">
            <img
              src={getAssetUrl('/assets/images/rsb-gedung.jpg')}
              alt="Gedung Utama RS Bhayangkara Lemdiklat Polri"
              className="w-full h-80 sm:h-96 object-cover object-center"
              onError={(e) => {
                (e.target as HTMLImageElement).src = getAssetUrl('/assets/images/rsb_gedung.jpg');
              }}
            />
          </div>
        </div>
      </div>

      {/* Visi & Misi */}
      <div className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-extrabold text-amber-700 uppercase tracking-widest block">
            PEDOMAN ARAH STRATEGIS
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#000b21] tracking-tight mt-1">
            Visi & Misi RS Bhayangkara Lemdiklat POLRI
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Card VISI */}
          <div className="lg:col-span-5 bg-[#000b21] text-white p-8 md:p-10 rounded-3xl border border-[#0d2240] shadow-md flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0d2240] text-amber-400 flex items-center justify-center border border-amber-400/20">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-extrabold text-amber-400 uppercase tracking-widest block mb-1">
                  VISI
                </span>
                <h3 className="text-xl sm:text-2xl font-black leading-snug">
                  RS Bhayangkara Lemdiklat Polri
                </h3>
              </div>
              <p className="text-slate-200 text-sm md:text-base leading-relaxed bg-[#0d2240]/80 p-5 rounded-2xl border border-slate-700">
                “Menjadi Rumah Sakit pilihan bagi Pegawai Negeri pada Polri dan keluarga serta masyarakat umum di wilayah Jakarta Selatan.”
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-800 text-xs text-slate-400 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-400" />
              <span>Wilayah Kerja Jakarta Selatan</span>
            </div>
          </div>

          {/* Card MISI */}
          <div className="lg:col-span-7 bg-white p-8 md:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#eff4ff] text-[#0d2240] flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-extrabold text-amber-700 uppercase tracking-widest block">
                  MISI
                </span>
                <h3 className="text-xl font-extrabold text-[#000b21]">
                  Pilar Misi Pelayanan & Pembangunan
                </h3>
              </div>
            </div>

            <ol className="space-y-4">
              <li className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#f8f9ff] border border-slate-200/80">
                <span className="w-7 h-7 rounded-xl bg-[#000b21] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  1
                </span>
                <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                  Melaksanakan dukungan kesehatan bagi operasional Polri secara optimal;
                </p>
              </li>

              <li className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#f8f9ff] border border-slate-200/80">
                <span className="w-7 h-7 rounded-xl bg-[#000b21] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  2
                </span>
                <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                  Memberikan pelayanan kesehatan secara prima bagi Pegawai Negeri pada Polri dan keluarga serta masyarakat umum;
                </p>
              </li>

              <li className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#eff4ff] border border-blue-200">
                <span className="w-7 h-7 rounded-xl bg-amber-600 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  3
                </span>
                <p className="text-xs sm:text-sm text-slate-900 font-semibold leading-relaxed">
                  Memberikan pelayanan unggulan <span className="text-amber-800 font-bold">One Stop Service</span> bagi Pasien Penyakit Dalam dan Bedah Mulut tanpa antrian;
                </p>
              </li>

              <li className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#f8f9ff] border border-slate-200/80">
                <span className="w-7 h-7 rounded-xl bg-[#000b21] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  4
                </span>
                <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                  Meningkatkan kemampuan Sumber Daya Manusia Rumah Sakit Bhayangkara Lemdiklat Polri yang profesional, modern dan terpercaya;
                </p>
              </li>

              <li className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#f8f9ff] border border-slate-200/80">
                <span className="w-7 h-7 rounded-xl bg-[#000b21] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  5
                </span>
                <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                  Meningkatkan kebersamaan dan kesejahteraan Sumber Daya Manusia Rumah Sakit Bhayangkara Lemdiklat Polri.
                </p>
              </li>
            </ol>
          </div>
        </div>
      </div>

      {/* Nilai Budaya Pelayanan */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200">
        <h3 className="text-lg font-extrabold text-[#000b21] mb-6 text-center">
          Tata Nilai Pelayanan: S.I.A.G.A (Santun, Ikhlas, Akuntabel, Gesit, Amanah)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 text-center">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="text-2xl font-black text-[#000b21] mb-1">S</div>
            <div className="font-bold text-xs text-slate-900">Santun</div>
            <div className="text-[11px] text-slate-500 mt-1">Ramah dan hormat kepada setiap insan</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="text-2xl font-black text-[#000b21] mb-1">I</div>
            <div className="font-bold text-xs text-slate-900">Ikhlas</div>
            <div className="text-[11px] text-slate-500 mt-1">Mengabdi dengan ketulusan nurani</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="text-2xl font-black text-[#000b21] mb-1">A</div>
            <div className="font-bold text-xs text-slate-900">Akuntabel</div>
            <div className="text-[11px] text-slate-500 mt-1">Dapat dipertanggungjawabkan secara medis</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="text-2xl font-black text-[#000b21] mb-1">G</div>
            <div className="font-bold text-xs text-slate-900">Gesit</div>
            <div className="text-[11px] text-slate-500 mt-1">Cepat, tepat, dan tanggap dalam kedaruratan</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="text-2xl font-black text-[#000b21] mb-1">A</div>
            <div className="font-bold text-xs text-slate-900">Amanah</div>
            <div className="text-[11px] text-slate-500 mt-1">Menjaga privasi dan kerahasiaan medis</div>
          </div>
        </div>
      </div>

      {/* Lokasi & Peta Interaktif RS Bhayangkara */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-8 md:p-10 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-amber-700 uppercase tracking-widest">
              <MapPin className="w-4 h-4 text-amber-600" />
              <span>LOKASI & AKSES STRATEGIS</span>
            </div>
            <h3 className="text-2xl font-extrabold text-[#000b21]">
              Peta Lokasi RS Bhayangkara Lemdiklat POLRI
            </h3>
            <p className="text-sm text-slate-600">
              Kawasan Lemdiklat POLRI, Jl. Ciputat Raya No.40, RT.5/RW.1, Pd. Pinang, Kec. Kebayoran Lama, Kota Jakarta Selatan, DKI Jakarta 12310
            </p>
          </div>

          <a
            href="https://maps.app.goo.gl/G4ZVqZzzGf8VDhKz7"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#000b21] hover:bg-[#0d2240] text-white px-5 py-3 rounded-xl text-xs font-bold transition-all shadow-md shrink-0 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-amber-400" />
            <span>Buka di Aplikasi Google Maps</span>
          </a>
        </div>

        {/* Embedded Interactive Google Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          <div className="lg:col-span-8 h-80 sm:h-96 w-full bg-slate-100 relative">
            <iframe
              title="Peta Lokasi RS Bhayangkara Lemdiklat Polri"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3965.825755483084!2d106.76845027402612!3d-6.286621061531915!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x329cb155bb8ffb8d%3A0xa22c77e62a35b3bc!2sRumah%20Sakit%20Bhayangkara%20Lemdiklat%20Polri!5e0!3m2!1sid!2sid!4v1791787114346!5m2!1sid!2sid"
              className="w-full h-full border-0 min-h-[340px]"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>

          <div className="lg:col-span-4 p-6 sm:p-8 bg-[#000b21] text-white flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest block">
                Panduan Kedatangan & Rute
              </span>

              <div className="space-y-3.5 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <Navigation className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Akses Gerbang Utama:</strong>
                    <span>Masuk melalui gerbang Komplek Lemdiklat Polri di Jl. Ciputat Raya. Pos keamanan 24 jam siap mengarahkan.</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Hotline Informasi:</strong>
                    <span>(021) 723-3330 / Hotline IGD: (021) 723-3333</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Email Resmi:</strong>
                    <a
                      href="mailto:rs@rsbhayangkaralemdiklatpolri.com"
                      className="hover:text-amber-400 transition-colors break-all"
                    >
                      rs@rsbhayangkaralemdiklatpolri.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Jam Operasional:</strong>
                    <span>IGD & Rawat Inap: 24 Jam Non-Stop</span>
                  </div>
                </div>
              </div>
            </div>

            <a
              href="https://maps.app.goo.gl/G4ZVqZzzGf8VDhKz7"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 text-center"
            >
              <Navigation className="w-4 h-4" />
              <span>Mulai Navigasi GPS</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

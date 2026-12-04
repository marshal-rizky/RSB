import React, { useState, useEffect } from 'react';
import { FACILITIES } from '../data/mockData';
import type { Facility } from '../types';
import { Check, Sparkles, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { getAssetUrl } from '../utils/assetHelper';

interface FacilitiesViewProps {
  onOpenQueue: () => void;
}

const FacilityImageSlider: React.FC<{ facility: Facility }> = ({ facility }) => {
  const images = (facility.images && facility.images.length > 0) ? facility.images : [facility.image];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (images.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [images.length, isPaused]);

  return (
    <div
      className="w-full h-full relative overflow-hidden bg-slate-900 group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {images.map((imgSrc, idx) => (
        <img
          key={idx}
          src={getAssetUrl(imgSrc)}
          alt={`${facility.name} ${idx + 1}`}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-in-out ${
            idx === currentIndex
              ? 'opacity-100 scale-100 z-10'
              : 'opacity-0 scale-105 pointer-events-none z-0'
          }`}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (!target.src.includes('./')) {
              target.src = getAssetUrl(imgSrc.replace(/^\/+/, ''));
            }
          }}
        />
      ))}

      {/* Facility Tag Badge */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none">
        <span className="bg-[#000b21]/90 backdrop-blur-md text-amber-400 font-extrabold text-[11px] px-3 py-1 rounded-full shadow border border-amber-400/30">
          {facility.tag}
        </span>
      </div>

      {/* Slider Controls for multiple images */}
      {images.length > 1 && (
        <>
          {/* Navigation Arrows */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
            }}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-[#000b21] text-white flex items-center justify-center backdrop-blur-md transition-all opacity-80 hover:opacity-100 shadow-md cursor-pointer border border-white/10"
            aria-label="Gambar Sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCurrentIndex((prev) => (prev + 1) % images.length);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-[#000b21] text-white flex items-center justify-center backdrop-blur-md transition-all opacity-80 hover:opacity-100 shadow-md cursor-pointer border border-white/10"
            aria-label="Gambar Berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Dots Indicator & Counter */}
          <div className="absolute bottom-3 inset-x-0 z-20 flex items-center justify-center">
            <div className="bg-[#000b21]/80 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 border border-white/10 shadow-lg">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(idx);
                  }}
                  className={`transition-all rounded-full cursor-pointer ${
                    idx === currentIndex
                      ? 'w-5 h-2 bg-amber-400'
                      : 'w-2 h-2 bg-white/40 hover:bg-white'
                  }`}
                  aria-label={`Pindah ke gambar ${idx + 1}`}
                />
              ))}
              <span className="text-[10px] text-white/80 font-bold ml-1 tabular-nums">
                {currentIndex + 1}/{images.length}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const FacilitiesView: React.FC<FacilitiesViewProps> = ({ onOpenQueue }) => {
  const [selectedFilter, setSelectedFilter] = useState('Semua');

  const categories = ['Semua', 'Diagnostik', 'Kegawatdaruratan', 'Rawat Inap', 'Penunjang Medis'];

  const filteredFacilities = selectedFilter === 'Semua'
    ? FACILITIES
    : FACILITIES.filter(f => f.category === selectedFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-10">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#000b21] to-[#0d2240] rounded-3xl p-8 md:p-12 text-white relative overflow-hidden border border-[#0d2240]">
        <div className="max-w-3xl relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TEKNOLOGI MEDIS MODERN & KEDOKTERAN KEPOLISIAN</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Fasilitas Canggih Berstandar Internasional
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Dilengkapi perangkat diagnostik generasi teranyar dan infrastruktur rumah sakit yang dirancang untuk kenyamanan, akurasi, dan keselamatan tertinggi pasien.
          </p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-slate-200">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedFilter(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedFilter === cat
                ? 'bg-[#000b21] text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Facilities Cards */}
      <div className="space-y-8">
        {filteredFacilities.map((facility, index) => (
          <div
            key={facility.id}
            className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all grid grid-cols-1 lg:grid-cols-12 gap-0"
          >
            <div className={`lg:col-span-5 h-64 lg:h-auto relative overflow-hidden bg-slate-900 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
              <FacilityImageSlider facility={facility} />
            </div>

            <div className={`lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between ${index % 2 === 1 ? 'lg:order-1' : ''}`}>
              <div>
                <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">
                  KATEGORI: {facility.category}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#000b21] mt-1 mb-3">
                  {facility.name}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {facility.description}
                </p>

                <div className="space-y-2.5 bg-slate-50 p-5 rounded-2xl border border-slate-200/80 mb-6">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                    Spesifikasi & Keunggulan Alat:
                  </span>
                  {facility.specs.map((spec, sIdx) => (
                    <div key={sIdx} className="flex items-center gap-2.5 text-xs text-slate-700">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </div>
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={onOpenQueue}
                  className="bg-[#000b21] hover:bg-[#0d2240] text-white text-xs font-bold px-6 py-3 rounded-xl transition-colors cursor-pointer flex items-center gap-2"
                >
                  <span>Konsultasi / Jadwalkan Pemeriksaan</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { SERVICES } from '../data/mockData';
import { useContent } from '../utils/content';
import { Activity, CheckCircle2, CalendarCheck, Shield } from 'lucide-react';

interface ServicesViewProps {
  onOpenQueue: () => void;
  onOpenEmergency: () => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({ onOpenQueue, onOpenEmergency }) => {
  const services = useContent('services', SERVICES);
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const categories = ['Semua', 'Rawat Jalan', 'Rawat Inap', 'Kegawatdaruratan', 'Preventif', 'Terapis', 'Khusus'];

  const filteredServices = selectedCategory === 'Semua' 
    ? services 
    : services.filter(s => s.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-10">
      {/* Header Banner */}
      <div className="bg-[#000b21] rounded-3xl p-8 md:p-12 text-white relative overflow-hidden border border-[#0d2240]">
        <div className="max-w-3xl relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#0d2240] px-3 py-1 rounded-full text-xs font-semibold text-amber-400">
            <Shield className="w-3.5 h-3.5" />
            <span>STANDAR PELAYANAN KESEHATAN PARIPURNA</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Pelayanan Medis & Instalasi Terpadu
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Menyediakan spektrum perawatan medis holistik dari respons kegawatdaruratan 24 jam, poliklinik spesialis eksekutif, rawat inap terpadu, hingga kedokteran forensik kepolisian.
          </p>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-slate-200">
        {categories.map((cat) => {
          const count = cat === 'Semua' ? services.length : services.filter(s => s.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-[#000b21] text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{cat}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                selectedCategory === cat ? 'bg-amber-400 text-[#000b21]' : 'bg-slate-100 text-slate-600'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service) => (
          <div
            key={service.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0d2240] flex items-center justify-center">
                  <Activity className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-extrabold px-2.5 py-1 bg-amber-50 text-amber-800 rounded-full">
                  {service.category}
                </span>
              </div>

              <h3 className="font-extrabold text-base text-slate-900 mb-2">
                {service.name}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                {service.description}
              </p>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Keunggulan Layanan:
                </span>
                {service.features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 mt-4 border-t border-slate-100 flex gap-2">
              {service.category === 'Kegawatdaruratan' ? (
                <button
                  onClick={onOpenEmergency}
                  className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Hotline IGD (021) 723-3333
                </button>
              ) : (
                <button
                  onClick={onOpenQueue}
                  className="w-full py-2.5 bg-[#000b21] hover:bg-[#0d2240] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CalendarCheck className="w-4 h-4 text-amber-400" />
                  <span>Daftar Layanan Online</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { X, CheckCircle2, User, Phone, ArrowRight, ArrowLeft, Printer, ShieldCheck, QrCode } from 'lucide-react';
import { DOCTORS } from '../data/mockData';
import { useContent } from '../utils/content';
import { getDoctorAvailability, useWibClock } from '../utils/scheduleHelper';
import type { QueueTicket } from '../types';

interface QueueModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultDoctorId?: string;
}

export const QueueModal: React.FC<QueueModalProps> = ({ isOpen, onClose, defaultDoctorId }) => {
  const doctors = useContent('doctors', DOCTORS);
  const now = useWibClock(60000);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [insuranceType, setInsuranceType] = useState<'BPJS' | 'Polri/ASN' | 'Asabri' | 'Umum'>('BPJS');
  const [nik, setNik] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  
  const [selectedClinic, setSelectedClinic] = useState('Semua Poliklinik');
  const [selectedDoctorId, setSelectedDoctorId] = useState(defaultDoctorId || doctors[0]?.id || 'dr-priyo');
  const [appointmentDate, setAppointmentDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [session, setSession] = useState('Sesi Pagi (08:00 - 11:30 WIB)');
  const [ticket, setTicket] = useState<QueueTicket | null>(null);

  if (!isOpen) return null;

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (!name || !nik || !phone) {
        alert('Mohon lengkapi NIK, Nama Lengkap, dan Nomor Telepon.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      const selectedDoc = doctors.find(d => d.id === selectedDoctorId) || doctors[0];
      const prefix = insuranceType === 'Polri/ASN' ? 'P' : insuranceType === 'BPJS' ? 'B' : 'U';
      const randomNum = Math.floor(Math.random() * 80) + 10;
      const generatedCode = `${prefix}-${randomNum.toString().padStart(3, '0')}`;
      
      const newTicket: QueueTicket = {
        ticketNumber: generatedCode,
        patientName: name,
        nik: nik,
        clinic: selectedClinic,
        doctor: selectedDoc.name,
        insuranceType: insuranceType,
        date: appointmentDate,
        session: session,
        estimatedTime: session.includes('Pagi') ? '09:15 WIB' : '14:00 WIB',
        createdAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
      };

      setTicket(newTicket);
      setStep(3);
    }
  };

  const resetForm = () => {
    setStep(1);
    setNik('');
    setName('');
    setPhone('');
    setTicket(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-[#000b21] text-white p-5 flex items-center justify-between border-b border-[#0d2240]">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <h3 className="font-extrabold text-base tracking-tight">SISTEM PENDAFTARAN ANTREAN ONLINE</h3>
            </div>
            <p className="text-slate-400 text-xs mt-0.5">RS Bhayangkara Tk. III Lemdiklat POLRI (SIMRS Presisi)</p>
          </div>
          <button
            onClick={resetForm}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Stepper Progress Indicator */}
        <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex items-center justify-between text-xs">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'font-bold text-[#000b21]' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 1 ? 'bg-[#000b21] text-white' : 'bg-slate-200'}`}>1</span>
            <span>Data Pasien & Penjamin</span>
          </div>
          <div className="h-0.5 w-8 bg-slate-300"></div>
          <div className={`flex items-center gap-2 ${step >= 2 ? 'font-bold text-[#000b21]' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 2 ? 'bg-[#000b21] text-white' : 'bg-slate-200'}`}>2</span>
            <span>Pilih Poli & Dokter</span>
          </div>
          <div className="h-0.5 w-8 bg-slate-300"></div>
          <div className={`flex items-center gap-2 ${step === 3 ? 'font-bold text-emerald-700' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 3 ? 'bg-emerald-600 text-white' : 'bg-slate-200'}`}>3</span>
            <span>Tiket Antrean</span>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {step === 1 && (
            <form onSubmit={handleNext} className="space-y-5">
              {/* Jenis Penjamin */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Pilih Kategori Penjamin Pasien
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(['BPJS', 'Polri/ASN', 'Asabri', 'Umum'] as const).map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setInsuranceType(type)}
                      className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                        insuranceType === type
                          ? 'border-[#000b21] bg-[#0d2240] text-white font-bold shadow-sm'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs">{type === 'Polri/ASN' ? 'Dinas POLRI/PNS' : type}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Data Identitas */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor Identitas (NIK KTP / NRP Anggota) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      required
                      placeholder="Masukkan 16 digit NIK atau NRP"
                      value={nik}
                      onChange={(e) => setNik(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0d2240]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap Pasien <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Bripka Ahmad Supriyadi"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0d2240]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor WhatsApp / HP Aktif <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="tel"
                      required
                      placeholder="08xxxxxxxxxx (Notifikasi tiket akan dikirimkan ke sini)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0d2240]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="bg-[#000b21] hover:bg-[#0d2240] text-white px-6 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <span>Lanjut Pilih Poliklinik</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleNext} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Poliklinik Tujuan
                </label>
                <select
                  value={selectedClinic}
                  onChange={(e) => setSelectedClinic(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0d2240]"
                >
                  <option value="Semua Poliklinik">Semua Poliklinik</option>
                  <option value="Penyakit Dalam">Poli Penyakit Dalam (One Stop Service)</option>
                  <option value="Gigi & Bedah Mulut">Poli Bedah Mulut & Spesialis Gigi (One Stop Service)</option>
                  <option value="Jantung">Poli Jantung & Pembuluh Darah</option>
                  <option value="Anak">Poli Spesialis Anak</option>
                  <option value="Bedah Umum">Poli Bedah Umum</option>
                  <option value="Kandungan">Poli Kebidanan & Kandungan (Sp.OG)</option>
                  <option value="Paru">Poli Paru (Pulmonologi)</option>
                  <option value="Mata">Poli Mata (Oftalmologi)</option>
                  <option value="Ortopedi">Poli Ortopedi & Traumatologi</option>
                  <option value="Neurologi">Poli Neurologi / Saraf</option>
                  <option value="Kulit">Poli Kulit & Kelamin (Sp.DVE)</option>
                  <option value="THT">Poli THT-KL</option>
                  <option value="Urologi">Poli Urologi</option>
                  <option value="Rehabilitasi">Pusat Fisioterapi & Rehab Medis</option>
                  <option value="Jiwa">Poli Kedokteran Jiwa (Psikiatri) & Psikologi</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pilih Dokter Praktik ({doctors.filter(d => selectedClinic === 'Semua Poliklinik' || d.specialty.toLowerCase().includes(selectedClinic.toLowerCase())).length} Dokter Tersedia)
                </label>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {doctors.filter(d => selectedClinic === 'Semua Poliklinik' || d.specialty.toLowerCase().includes(selectedClinic.toLowerCase())).map((doc) => {
                    const avail = getDoctorAvailability(doc, 'Semua', now);
                    return (
                    <label
                      key={doc.id}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedDoctorId === doc.id
                          ? 'border-[#000b21] bg-slate-50 ring-1 ring-[#000b21]'
                          : 'border-slate-200 hover:bg-slate-50/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="doctorChoice"
                        value={doc.id}
                        checked={selectedDoctorId === doc.id}
                        onChange={() => setSelectedDoctorId(doc.id)}
                        className="text-[#0d2240] focus:ring-[#0d2240]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900">{doc.name}</div>
                        <div className="text-[11px] text-slate-500">{doc.specialty} • {doc.room}</div>
                        <div className="text-[10px] text-amber-700 font-semibold">{doc.days.join(', ')} ({doc.time})</div>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${avail.badgeClass}`}>
                        {avail.label}
                      </span>
                    </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Kunjungan
                  </label>
                  <input
                    type="date"
                    required
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0d2240]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sesi Waktu Pelayanan
                  </label>
                  <select
                    value={session}
                    onChange={(e) => setSession(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0d2240]"
                  >
                    <option value="Sesi Pagi (08:00 - 11:30 WIB)">Sesi Pagi (08:00 - 11:30 WIB)</option>
                    <option value="Sesi Siang (13:00 - 16:00 WIB)">Sesi Siang (13:00 - 16:00 WIB)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali</span>
                </button>
                <button
                  type="submit"
                  className="bg-[#000b21] hover:bg-[#0d2240] text-white px-6 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <span>Konfirmasi & Terbitkan Tiket</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </button>
              </div>
            </form>
          )}

          {step === 3 && ticket && (
            <div className="space-y-6 text-center">
              {/* Ticket Card */}
              <div className="border-2 border-dashed border-[#0d2240] bg-[#f8f9ff] p-6 rounded-2xl relative shadow-sm text-left">
                <div className="flex items-start justify-between border-b border-slate-200 pb-3 mb-4">
                  <div>
                    <span className="text-[10px] font-bold tracking-widest uppercase bg-[#0d2240] text-white px-2 py-0.5 rounded">
                      TIKET RESMI ANTREAN POLIKLINIK
                    </span>
                    <h4 className="text-sm font-extrabold text-[#000b21] mt-1">RS BHAYANGKARA LEMDIKLAT POLRI</h4>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block">Penjamin:</span>
                    <span className="text-xs font-bold text-amber-700">{ticket.insuranceType}</span>
                  </div>
                </div>

                {/* Queue Number Callout */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 text-center my-3 shadow-inner">
                  <div className="text-xs text-slate-500 font-semibold">NOMOR ANTREAN ANDA</div>
                  <div className="text-4xl font-extrabold text-[#000b21] tracking-tight py-1 font-mono">
                    {ticket.ticketNumber}
                  </div>
                  <div className="text-xs font-bold text-emerald-700">
                    Estimasi Pelayanan: {ticket.estimatedTime}
                  </div>
                </div>

                {/* Patient & Clinic Details */}
                <div className="grid grid-cols-2 gap-3 text-xs pt-2">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Nama Pasien:</span>
                    <strong className="text-slate-900">{ticket.patientName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">NIK / NRP:</span>
                    <strong className="text-slate-900">{ticket.nik}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Poliklinik Tujuan:</span>
                    <strong className="text-slate-900">{ticket.clinic}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Dokter Pemeriksa:</span>
                    <strong className="text-slate-900">{ticket.doctor}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Tanggal & Sesi:</span>
                    <strong className="text-slate-900">{ticket.date} ({ticket.session.split(' ')[1]})</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Diterbitkan Pada:</span>
                    <strong className="text-slate-900">{ticket.createdAt}</strong>
                  </div>
                </div>

                {/* QR Code Graphic Mockup */}
                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-slate-500 text-[11px]">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-8 h-8 text-[#0d2240]" />
                    <span>Tunjukkan tiket ini atau QR ke loket pendaftaran mandiri saat tiba.</span>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-[#000b21] hover:bg-[#0d2240] text-white px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Tiket / Unduh Bukti</span>
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-5 py-2.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Selesai
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

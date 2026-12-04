export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  subSpecialty?: string;
  rating: number;
  experienceYears: number;
  sipNumber: string;
  days: string[];
  time: string;
  room: string;
  quotaLeft: number;
  status: 'Tersedia' | 'Penuh' | 'Siaga Polri';
  image: string;
}

export interface Facility {
  id: string;
  name: string;
  category: 'Diagnostik' | 'Rawat Inap' | 'Kegawatdaruratan' | 'Penunjang Medis';
  description: string;
  specs: string[];
  image: string;
  images?: string[];
  tag: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  features: string[];
}

export interface QueueTicket {
  ticketNumber: string;
  patientName: string;
  nik: string;
  clinic: string;
  doctor: string;
  insuranceType: 'BPJS' | 'Polri/ASN' | 'Asabri' | 'Umum';
  date: string;
  session: string;
  estimatedTime: string;
  createdAt: string;
}

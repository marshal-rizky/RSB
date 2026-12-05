// Shapes returned by GET /api/content?type=<type> (BACKEND.md, "Bentuk data").

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  subSpecialty: string;
  sipNumber: string;
  days: string[];
  time: string;
  room: string;
  status: 'Tersedia' | 'Penuh';
  quotaLeft: number;
  experienceYears: number;
  rating: number;
  image: string;
}

export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  features: string[];
}

export interface Facility {
  id: string;
  name: string;
  category: string;
  tag: string;
  description: string;
  specs: string[];
  image: string;
  images: string[];
}

export interface News {
  id: string;
  title: string;
  category: string;
  date: string;
  summary: string;
  body: string;
  image: string;
  images: string[];
  videoUrl: string;
  published: boolean;
}

export interface Bed {
  id: string;
  code: string;
  type: string;
  room: string;
  /** Room class: "1A", "1B", "2", "3", "VIP", or "" when not set (ICU, NICU...). */
  kelas: string;
  total: number;
  available: number;
  percentage: string;
  source: 'cms' | 'simrs';
  updatedAt: string;
}

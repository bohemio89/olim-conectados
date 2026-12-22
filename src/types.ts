export type KupaName = 'Maccabi' | 'Clalit' | 'Meuhedet' | 'Leumit' | 'Privado' | 'No estoy seguro';

export type SpanishLevel = 'Nativo' | 'Fluido' | 'Básico';

export interface DoctorReview {
  id: string;
  author: string;
  date: string;
  rating?: number; // 1 to 5
  spanishFluencyRating?: number; // 1 to 5
  listeningTimeRating?: number; // 1 to 5
  conservativeApproachRating?: number; // 1 to 5: prioritizes non-invasive diagnostics before surgery
  comment: string;
  isVerifiedOle?: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  kupot: (KupaName | string)[];
  city: string;
  address?: string;
  phone?: string;
  spanishLevel?: SpanishLevel;
  rating?: number;
  reviewsCount?: number;
  consultationFocus?: string;
  receptionHours?: string;
  acceptsNewPatients?: boolean;
  reviews: DoctorReview[];
  isCommunityAdded?: boolean;
  uploadedAt?: string;
  experienceComment?: string;
  officialLink?: string;
}

export interface StoreContact {
  type: 'whatsapp' | 'instagram' | 'facebook' | 'web' | 'phone' | 'email';
  url: string;
  label: string;
}

export interface CommunityStore {
  id: string;
  filterCategory?: 'Panaderías' | 'Comida casera' | 'Productos latinos' | 'Por encargo';
  zone?: 'Tel Aviv' | 'Merkaz' | 'Jerusalén' | 'Haifa' | 'Todo Israel';
  shortAddress?: string;
  shortHours?: string;
  tags?: string[];
  contacts?: StoreContact[];
  logo?: string;
  name: string;
  category: 
    | 'Almacén Rioplatense / Latino' | 'Almacén de productos importados' 
    | 'Carnicería (Cortes Latinos)' 
    | 'Empanadas y Comida Casera' 
    | 'Panadería, Café y Facturas'
    | 'Emprendimiento de Olim (Sin Local / Por Encargo)';
  city: string;
  address: string;
  phone: string;
  description: string;
  specialties: string[];
  hours: string;
  isIconic?: boolean;
  isEntrepreneurship?: boolean; // Emprendimiento de Olim Jadashim
  orderMethod?: 'WhatsApp' | 'Instagram' | 'Local a la Calle' | 'Online';
  instagramOrWeb?: string;
  wazeLink?: string;
  orderUrl?: string;
}

export interface CommunityGroup {
  id: string;
  title: string;
  platform: 'WhatsApp' | 'Facebook' | 'Web & Sedes Nacionales' | 'Web' | 'Telegram';
  category: 'Búsqueda de Empleo' | 'Alquileres y Vivienda' | 'Trámites y Burocracia' | 'Comunidades por Ciudad';
  cityOrScope: string;
  membersCount: string;
  description: string;
  link: string;
}

export interface NightlifeVenue {
  id: string;
  name: string;
  category: 'Fiesta & Baile Latino' | 'Boliche & Club Latino' | 'Bar & After Office' | 'Salsa & Bachata Social';
  city: string;
  address: string;
  musicStyles: string[];
  schedule: string;
  atmosphere: string;
  description: string;
  highlights: string[];
  priceRange?: string; // e.g. "₪50 - ₪80" o "Entrada libre"
  instagramOrWeb?: string;
  instagram?: string;
  phoneOrTickets?: string;
  ticketLink?: string;
  ticketUrl?: string;
  isPopularWithOlim?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

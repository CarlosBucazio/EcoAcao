export type LocationType = 'event' | 'disposal' | 'seedling' | 'plantSale';

export interface EventItem {
  id: string;
  title: string;
  date: string;
  points: number;
  category: string;
  description?: string;
  image: string | number;
  location: string;
  hours?: number;
  isRemote?: boolean;
  checkinCode?: string;
}

export interface VideoItem {
  id: string;
  title: string;
  youtubeUrl: string;
  thumbnail: string | number;
  duration: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
}

export interface MapPlace {
  id: string;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  type: LocationType;
  category?: string;
  createdBy?: string;
  imageUrl?: string;
  isRemote?: boolean;
  source?: 'supabase' | 'google' | 'openstreetmap' | 'mock';
}

export interface UserProfile {
  name: string;
  bio: string;
  totalPoints: number;
}

export interface AuthenticatedUser extends UserProfile {
  id: string;
  birthDate: string;
  cep: string;
  email: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  avatarUrl?: string;
  instagram?: string;
}

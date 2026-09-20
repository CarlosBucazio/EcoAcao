export type LocationType = 'event' | 'disposal' | 'seedling' | 'plantSale';

export interface EventItem {
  id: string;
  title: string;
  date: string;
  points: number;
  category: string;
  description?: string;
  image: string;
  location: string;
  hours?: number;
  isRemote?: boolean;
}

export interface VideoItem {
  id: string;
  title: string;
  youtubeUrl: string;
  thumbnail: string;
  duration: string;
}

export interface MapPlace {
  id: string;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  type: LocationType;
  createdBy?: string;
  imageUrl?: string;
  isRemote?: boolean;
  source?: 'supabase' | 'google' | 'openstreetmap' | 'mock';
}

export interface UserProfile {
  name: string;
  bio: string;
  totalPoints: number;
  completedEvents: EventItem[];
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

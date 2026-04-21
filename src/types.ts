export type PurchaseType = 'single' | 'quarter_season' | 'half_season' | 'full_season';

export interface Movie {
  id: string;
  title: string;
  vj: string;
  category: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  type: 'single' | 'series';
  pricing: {
    single: number;
    quarter: number;
    half: number;
    full: number;
  };
  createdAt: any;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  senderPhone: string;
  movieId: string;
  movieTitle: string;
  amount: number;
  purchaseType: PurchaseType;
  status: 'pending' | 'completed';
  createdAt: any;
}

export interface DownloadState {
  movieId: string;
  progress: number;
  status: 'pending' | 'downloading' | 'completed' | 'error';
  blob?: Blob;
}

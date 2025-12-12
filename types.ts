
export interface User {
  id: string;
  name: string;
  avatar: string;
  role: 'Autista' | 'Familiar' | 'Profissional' | 'Simpatizante';
  city?: string;
  state?: string;
  phone?: string;
  email?: string;
  followers?: number;
  following?: number;
  likes?: number;
  shares?: number;
  postsCount?: number;
  pixKey?: string;
  isVerified?: boolean;
  phoneVerified?: boolean; // Novo campo para verificação de SMS
  blockedUsers?: string[];
  security?: {
    threeFactorEnabled?: boolean;
  };
  password?: string;
}

export interface Comment {
  id: string;
  author: User;
  content: string;
  timestamp: string;
}

export interface Post {
  id: string;
  author: User;
  content: string;
  image?: string;
  video?: string;
  likes: number;
  shares?: number;
  comments: Comment[];
  timestamp: string;
  tags: string[];
  
  type?: 'regular' | 'diary' | 'report' | 'shared' | 'ad';
  diaryPage?: number;
  diaryFor?: string;
  diaryFrameStyle?: 'polaroid' | 'rainbow' | 'tape' | 'cute' | 'sketch';
  reportType?: string;
  reportLocation?: string;
  
  originalPost?: Post;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'friend'; // 'friend' para outros usuários
  text: string;
  isError?: boolean;
  mediaType?: 'image' | 'video' | 'audio';
  mediaUrl?: string;
  timestamp?: number;
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'share' | 'system' | 'alert' | 'message';
  content: string;
  read: boolean;
  timestamp: string;
  user?: User;
}

export interface AdItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  expiration: number;
  clientName?: string;
  description?: string;
  paymentNotes?: string;
}

// Nova interface para Pedidos de Anúncio
export interface AdRequest {
  id: string;
  userId: string;
  userName: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  description: string;
  proofUrl: string; // Comprovante de pagamento
  status: 'pending' | 'approved' | 'rejected';
  timestamp: number;
}

// Interface para Chamadas
export interface CallSession {
  isActive: boolean;
  type: 'audio' | 'video';
  partner: User | null;
  status: 'calling' | 'connected' | 'ended';
}

export enum ViewState {
  FEED = 'FEED',
  MESSAGES = 'MESSAGES',
  PROFILE = 'PROFILE',
  RIGHTS = 'RIGHTS',
  GROUPS = 'GROUPS',
  LED_ADMIN = 'LED_ADMIN',
  ADM_LOGIN = 'ADM_LOGIN',
  ADM_DASHBOARD = 'ADM_DASHBOARD',
  AD_REQUEST = 'AD_REQUEST', // Tela para usuário enviar formulário
  AD_PLANS = 'AD_PLANS' // Nova tela de planos
}

export interface PostCardProps {
  post: Post;
  currentUser: User;
  onComment: (postId: string, text: string) => void;
  onShare: (postId: string) => void;
  onReport?: (type: 'post' | 'user', reason: string) => void;
  onBlock?: (userId: string) => void;
  onViewProfile?: (user: User) => void;
  isNested?: boolean;
}

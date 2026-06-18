export type UserRole = 'ADMIN' | 'INFLUENCER' | 'WRITER';
export type ProjectStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED' | 'ARCHIVED';
export type ConfidentialityLevel = 'PRIVATE' | 'INVITE_ONLY';
export type SuggestionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type LicenseType = 'EXCLUSIVE' | 'NON_EXCLUSIVE';
export type PaymentStatus = 'CREATED' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  isActive?: boolean;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
}

export interface Project {
  _id: string;
  title: string;
  description: string;
  category: string;
  audienceType: string;
  tone: string;
  deadline: string;
  budget: number;
  confidentiality: ConfidentialityLevel;
  status: ProjectStatus;
  owner: User;
  isFlagged: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  author: User;
  text: string;
  createdAt: string;
}

export interface Suggestion {
  _id: string;
  project: string | Project;
  author: User;
  content: string;
  status: SuggestionStatus;
  comments: Comment[];
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface Script {
  _id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  price: number;
  licenseType: LicenseType;
  seller: User;
  previewText: string;
  isPublished: boolean;
  isApproved: boolean;
  isFlagged: boolean;
  buyers: string[];
  contentUrl?: string;
  createdAt: string;
}

export interface Payment {
  _id: string;
  buyer: string;
  seller: string;
  script: string;
  amount: number;
  platformFee: number;
  sellerPayout: number;
  status: PaymentStatus;
  razorpayOrderId: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  recipient: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  refId?: string;
  refModel?: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ProjectMember {
  _id: string;
  project: string;
  user: User;
  role: 'OWNER' | 'WRITER';
  status: 'PENDING' | 'ACTIVE' | 'REMOVED';
  joinedAt?: string;
}

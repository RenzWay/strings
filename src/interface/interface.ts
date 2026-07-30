import type { User } from "firebase/auth";
import type { DocumentData } from "firebase/firestore";

export interface MobileSidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  userData: UserData | DocumentData | null;
}

export interface FABProps {
  label?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "surface" | "tertiary";
  size?: "small" | "medium" | "large";
}

export interface CardStringProps {
  id: string;
  avatar: string;
  name: string;
  username: string;
  createAt: string;
  commentCount: number;
  imageUrl: string;
  likesCount: number;
  isComment: boolean;
  isBookmark: boolean;
}
export interface ExtendedCardProps extends CardStringProps {
  postUid?: string;
  content?: string;
}

export interface AuthContextType {
  user: User | DocumentData | null;
  loading: boolean;
}

export interface MainLayoutProps {
  children: React.ReactNode;
}

export interface DetailPageProps {
  id: string;
  name: string;
  username: string;
  createAt: string;
  commentCount: number;
  likesCount: number;
  isBookmark: boolean;
  avatar: string;
}

export interface UserData {
  uid: string;
  username: string;
  name: string;
  bio: string;
  avatar_url: string;
  banner_url: string;
  is_private: boolean;
  is_verified: boolean;
  is_anonymous: boolean;
  createAt: string;
}

export interface UserProfileData {
  uid: string;
  name: string;
  username: string;
  bio: string;
  avatar_url: string;
  banner_url: string;
  createAt: string;
  followingCount: number;
  followerCount: number;
}

export interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserData: {
    uid: string;
    name: string;
    username: string;
    bio: string;
    avatar_url: string;
    banner_url: string;
  };
}

export interface HeaderProfileProps {
  name?: string;
  postCount?: number;
  isLoading?: boolean;
}

export interface AddPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  editPostId?: string | null;
  initialContent?: string;
  initialImage?: string;
  isComment?: boolean;
}

export interface ExploreHeaderProps {
  pager: string;
  onPagerChange: (value: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onClearSearch?: () => void;
  isSearching?: boolean;
  avatarUrl?: string;
  recentSearches?: string[];
  onSelectRecent?: (query: string) => void;
  onClearHistory?: () => void;
}

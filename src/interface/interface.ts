export interface CardStringProps {
  avatar: string;
  name: string;
  username: string;
  createAt: string;
  commentCount: number;
  likesCount: number;
  isBookmark: boolean;
}

export interface MainLayoutProps {
  children: React.ReactNode;
}

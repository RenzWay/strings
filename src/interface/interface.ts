export interface CardStringProps {
  id:string;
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

export interface DetailPageProps{
  id:string;
  name:string;
  username:string;
  createAt:string;
  commentCount:number;
  likesCount:number;
  isBookmark:boolean;
  avatar:string;
}
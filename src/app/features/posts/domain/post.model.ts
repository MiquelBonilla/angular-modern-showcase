export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
  tags?: string[];
  createdAt?: string;
}

export interface PostWithAuthor extends Post {
  author: {
    id: number;
    name: string;
    avatar?: string;
  };
}

export interface PostsPageParams {
  page: number;
  limit: number;
  userId?: number;
  tag?: string;
  query?: string;
}

export interface PostsPage {
  posts: Post[];
  total: number;
}

export interface Comment {
  id: number;
  postId: number;
  userId: number;
  body: string;
  createdAt?: string;
}

export interface CommentWithAuthor extends Comment {
  author: {
    id: number;
    name: string;
    avatar?: string;
  };
}

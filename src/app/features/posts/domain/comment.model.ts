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

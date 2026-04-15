export interface PostDto {
  id: string;
  userId: string;
  title: string;
  body: string;
  tags?: string[];
  createdAt?: string;
}

export interface CommentDto {
  id: string;
  postId: string;
  userId: string;
  body: string;
}

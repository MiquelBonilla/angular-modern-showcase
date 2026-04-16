export interface PostDto {
  id: string;
  userId: string;
  title: string;
  body: string;
  tags?: string[];
  createdAt?: string;
}


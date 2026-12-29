export interface CommentAuthor {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

export interface Comment {
  id: string;
  content?: string;
  body?: string;
  authorName?: string;
  author?: CommentAuthor | null;
  createdAt?: string;
}

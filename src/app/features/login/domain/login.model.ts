export interface User {
  id: number;
  name: string;
  password: string;
  email?: string;
  avatar?: string;
}

export interface Credentials {
  name: string;
  password: string;
}

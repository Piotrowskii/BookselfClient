export interface UserDto {
  id: string;
  email: string;
  displayName: string;
  imageUrl?: string | null;
  token: string;
}

export interface UserDetails {
  id: string;
  email: string;
  displayName: string;
  imageUrl?: string | null;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  displayName: string;
  email: string;
  password: string;
  country?: string | null;
}

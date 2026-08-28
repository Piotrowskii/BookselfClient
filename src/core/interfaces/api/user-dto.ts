export interface UserDto {
  id: string;
  email: string;
  displayName: string;
  imageUrl: string | null;
  token: string;
  refreshToken: string;
}
export interface RegisterDto {
  displayName: string;
  email: string;
  password: string;
  countryCode: string | null;
}
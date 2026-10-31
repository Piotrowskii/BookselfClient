import { MemberPreferencesDto } from "./member-preferences-dto";

export interface MemberDto {
  id: string;
  displayName: string;
  imageUrl: string | null;
  description: string | null;
  countryCode: string | null;
  created: string;
  preferences: MemberPreferencesDto;
}

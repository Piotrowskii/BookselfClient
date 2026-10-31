import { BookSourceLanguage } from "../../enums/api/book-source-language";
import { ProfileVisibility } from "../../enums/api/profile-visibility";

export interface MemberPreferencesDto {
  profileVisibility: ProfileVisibility;
  preferredLanguage: BookSourceLanguage | null;
}
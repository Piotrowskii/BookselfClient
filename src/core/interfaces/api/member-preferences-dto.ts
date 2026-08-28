import { VisibilityLevel } from "../../enums/api/visibility-level";

export interface MemberPreferencesDto {
  profileVisibility: VisibilityLevel;
  libraryVisibility: VisibilityLevel;
}
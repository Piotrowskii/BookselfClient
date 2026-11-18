import { FriendConnectionStatus } from "../../enums/api/friend-connection-status";
import { MemberPreferencesDto } from "./member-preferences-dto";

export interface MemberFriendDto {
  id: string;
  displayName: string;
  imageUrl: string | null;
  description: string | null;
  countryCode: string | null;
  created: string ;
  preferences: MemberPreferencesDto;
  friendshipStatus: FriendConnectionStatus;
  friendshipStatusModifiedAt: string | null;
}
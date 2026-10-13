import { FriendConnectionStatus } from "../../enums/api/friend-connection-status";
import { AchievementDto } from "./achievement-dto";

export interface MemberProfileDto {
  memberId: string;
  friendshipStatus: FriendConnectionStatus;
  totalBooksCount: number;
  readBooksCount: number;
  topAuthors: string[];
  recentlyAddedBooks: BookProfileSummaryDto[];
  recentlyRead: BookProfileSummaryDto[];
  recentlyFavourited: BookProfileSummaryDto[];
  currentlyReading: BookProfileSummaryDto[];
  superFavourites: BookProfileSummaryDto[];
  achievements: AchievementDto[];
}

export interface BookProfileSummaryDto {
  id: string; 
  title: string;
  isbn: string | null;
  authors: string[];
  coverUrl: string | null;
  addedAt: string;
  updatedAt: string;
}
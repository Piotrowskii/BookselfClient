import { AchievementType } from "../../enums/api/achievement-type";

export interface AchievementDto{
  type: AchievementType,
  earnedAt: string
}
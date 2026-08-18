import { useMemo } from "react";

import {
  calculateAverageEngagementRate,
  calculateAverageReach,
  calculateEngagement,
  calculateEngagementRate,
  findBestPostingDay,
  findBestPostingTime,
  findBestPostingSlot,
} from "../utils/analytics/metrics";

export function useAnalytics(content = []) {
  return useMemo(() => {
    const safeContent = Array.isArray(content)
      ? content
      : [];

    const totalReach =
      safeContent.reduce(
        (total, item) =>
          total +
          (Number(item?.reach) || 0),
        0
      );

    const totalLikes =
      safeContent.reduce(
        (total, item) =>
          total +
          (Number(item?.likes) || 0),
        0
      );

    const totalComments =
      safeContent.reduce(
        (total, item) =>
          total +
          (Number(item?.comments) || 0),
        0
      );

    const totalShares =
      safeContent.reduce(
        (total, item) =>
          total +
          (Number(item?.shares) || 0),
        0
      );

    const totalSaves =
      safeContent.reduce(
        (total, item) =>
          total +
          (Number(item?.saves) || 0),
        0
      );

    return {
      totalPosts: safeContent.length,

      totalReach,

      totalLikes,

      totalComments,

      totalShares,

      totalSaves,

      averageReach:
        calculateAverageReach(
          safeContent
        ),

      averageEngagementRate:
        calculateAverageEngagementRate(
          safeContent
        ),

      totalEngagement:
        safeContent.reduce(
          (total, item) =>
            total +
            calculateEngagement(item),
          0
        ),

      bestPostingDay:
        findBestPostingDay(
          safeContent
        ),

      bestPostingTime:
        findBestPostingTime(
          safeContent
        ),

      bestPostingSlot:
        findBestPostingSlot(
          safeContent
        ),

      engagementFor: (item) =>
        calculateEngagement(item),

      engagementRateFor: (item) =>
        calculateEngagementRate(item),
    };
  }, [content]);
}
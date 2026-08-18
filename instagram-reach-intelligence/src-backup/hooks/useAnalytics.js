import { useMemo } from "react";

import { useContent } from "../context/ContentContext";

import {
  calculateCommentRate,
  calculateEngagementRate,
  calculateFollowerConversionRate,
  calculateLikeRate,
  calculateReachImpressionRatio,
  calculateSaveRate,
  calculateShareRate,
  getDashboardMetrics,
  getTotalEngagement,
} from "../utils/analytics/metrics";

export function useAnalytics(dataOverride = null) {
  const { content } = useContent();

  const data = dataOverride || content;

  const metrics = useMemo(
    () => getDashboardMetrics(data),
    [data]
  );

  const totalEngagement = useMemo(
    () => getTotalEngagement(data),
    [data]
  );

  const enrichedContent = useMemo(() => {
    return data.map((item) => ({
      ...item,

      engagementRate:
        calculateEngagementRate(item),

      likeRate:
        calculateLikeRate(item),

      commentRate:
        calculateCommentRate(item),

      shareRate:
        calculateShareRate(item),

      saveRate:
        calculateSaveRate(item),

      followerConversionRate:
        calculateFollowerConversionRate(item),

      reachImpressionRatio:
        calculateReachImpressionRatio(item),
    }));
  }, [data]);

  return {
    data,
    content: enrichedContent,

    metrics,

    totalEngagement,

    calculateEngagementRate,
    calculateLikeRate,
    calculateCommentRate,
    calculateShareRate,
    calculateSaveRate,
    calculateFollowerConversionRate,
    calculateReachImpressionRatio,
  };
}

export default useAnalytics;
function toNumber(value) {
    const number = Number(value);
  
    return Number.isFinite(number) && number >= 0
      ? number
      : 0;
  }
  
  export function calculateTotal(data = [], field) {
    return data.reduce(
      (total, item) => total + toNumber(item[field]),
      0
    );
  }
  
  export function calculateAverage(data = [], field) {
    if (!data.length) return 0;
  
    return calculateTotal(data, field) / data.length;
  }
  
  export function calculateEngagementRate(item = {}) {
    const reach = toNumber(item.reach);
  
    if (reach === 0) return 0;
  
    const likes = toNumber(item.likes);
    const comments = toNumber(item.comments);
    const shares = toNumber(item.shares);
    const saves = toNumber(item.saves);
  
    return (
      ((likes + comments + shares + saves) / reach) *
      100
    );
  }
  
  export function calculateLikeRate(item = {}) {
    const reach = toNumber(item.reach);
  
    if (!reach) return 0;
  
    return (toNumber(item.likes) / reach) * 100;
  }
  
  export function calculateCommentRate(item = {}) {
    const reach = toNumber(item.reach);
  
    if (!reach) return 0;
  
    return (toNumber(item.comments) / reach) * 100;
  }
  
  export function calculateShareRate(item = {}) {
    const reach = toNumber(item.reach);
  
    if (!reach) return 0;
  
    return (toNumber(item.shares) / reach) * 100;
  }
  
  export function calculateSaveRate(item = {}) {
    const reach = toNumber(item.reach);
  
    if (!reach) return 0;
  
    return (toNumber(item.saves) / reach) * 100;
  }
  
  export function calculateFollowerConversionRate(item = {}) {
    const reach = toNumber(item.reach);
  
    if (!reach) return 0;
  
    return (
      (toNumber(item.followersGained) / reach) *
      100
    );
  }
  
  export function calculateReachImpressionRatio(item = {}) {
    const impressions = toNumber(item.impressions);
  
    if (!impressions) return 0;
  
    return (
      (toNumber(item.reach) / impressions) *
      100
    );
  }
  
  export function getTotalEngagement(data = []) {
    return data.reduce((total, item) => {
      return (
        total +
        toNumber(item.likes) +
        toNumber(item.comments) +
        toNumber(item.shares) +
        toNumber(item.saves)
      );
    }, 0);
  }
  
  export function getAverageEngagementRate(data = []) {
    if (!data.length) return 0;
  
    const total = data.reduce(
      (sum, item) =>
        sum + calculateEngagementRate(item),
      0
    );
  
    return total / data.length;
  }
  
  export function getBestByReach(data = []) {
    if (!data.length) return null;
  
    return [...data].sort(
      (a, b) =>
        toNumber(b.reach) - toNumber(a.reach)
    )[0];
  }
  
  export function getBestByLikes(data = []) {
    if (!data.length) return null;
  
    return [...data].sort(
      (a, b) =>
        toNumber(b.likes) - toNumber(a.likes)
    )[0];
  }
  
  export function getBestByShares(data = []) {
    if (!data.length) return null;
  
    return [...data].sort(
      (a, b) =>
        toNumber(b.shares) - toNumber(a.shares)
    )[0];
  }
  
  export function getBestBySaves(data = []) {
    if (!data.length) return null;
  
    return [...data].sort(
      (a, b) =>
        toNumber(b.saves) - toNumber(a.saves)
    )[0];
  }
  
  export function getBestByFollowers(data = []) {
    if (!data.length) return null;
  
    return [...data].sort(
      (a, b) =>
        toNumber(b.followersGained) -
        toNumber(a.followersGained)
    )[0];
  }
  
  export function getBestByEngagement(data = []) {
    if (!data.length) return null;
  
    return [...data].sort(
      (a, b) =>
        calculateEngagementRate(b) -
        calculateEngagementRate(a)
    )[0];
  }
  
  export function getDashboardMetrics(data = []) {
    return {
      totalPosts: data.filter(
        (item) =>
          item.contentType === "image" ||
          item.contentType === "carousel"
      ).length,
  
      totalReels: data.filter(
        (item) => item.contentType === "reel"
      ).length,
  
      totalReach: calculateTotal(
        data,
        "reach"
      ),
  
      totalImpressions: calculateTotal(
        data,
        "impressions"
      ),
  
      totalLikes: calculateTotal(
        data,
        "likes"
      ),
  
      totalComments: calculateTotal(
        data,
        "comments"
      ),
  
      totalShares: calculateTotal(
        data,
        "shares"
      ),
  
      totalSaves: calculateTotal(
        data,
        "saves"
      ),
  
      totalFollowersGained: calculateTotal(
        data,
        "followersGained"
      ),
  
      averageReach: calculateAverage(
        data,
        "reach"
      ),
  
      averageEngagementRate:
        getAverageEngagementRate(data),
  
      bestReach: getBestByReach(data),
  
      bestEngagement:
        getBestByEngagement(data),
    };
  }
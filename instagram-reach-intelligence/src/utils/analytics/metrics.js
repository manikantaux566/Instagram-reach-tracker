/*
 * Instagram Reach Intelligence
 * Analytics Engine
 */

/* =========================================
   BASIC HELPERS
========================================= */

export function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function calculateEngagement(item) {
  return (
    toNumber(item?.likes) +
    toNumber(item?.comments) +
    toNumber(item?.shares) +
    toNumber(item?.saves)
  );
}

export function calculateEngagementRate(item) {
  const reach = toNumber(item?.reach);

  if (reach <= 0) {
    return 0;
  }

  return (calculateEngagement(item) / reach) * 100;
}

export function calculateAverage(values = []) {
  const validValues = values
    .map(toNumber)
    .filter((value) => Number.isFinite(value));

  if (!validValues.length) {
    return 0;
  }

  return (
    validValues.reduce(
      (total, value) => total + value,
      0
    ) / validValues.length
  );
}

/* =========================================
   PERFORMANCE
========================================= */

export function calculateAverageReach(content = []) {
  if (!content.length) {
    return 0;
  }

  return calculateAverage(
    content.map((item) => item.reach)
  );
}

export function calculateAverageEngagementRate(
  content = []
) {
  if (!content.length) {
    return 0;
  }

  return calculateAverage(
    content.map(calculateEngagementRate)
  );
}

export function calculatePerformanceScore(item) {
  const reach = toNumber(item?.reach);
  const engagementRate =
    calculateEngagementRate(item);

  /*
   * This is intentionally a relative-friendly
   * score. It is not an Instagram benchmark.
   */
  return (
    Math.log10(reach + 1) * 60 +
    engagementRate * 40
  );
}

/* =========================================
   DATE HELPERS
========================================= */

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function getDayName(dateValue) {
  if (!dateValue) {
    return null;
  }

  /*
   * For YYYY-MM-DD, construct locally rather
   * than allowing UTC conversion to shift the day.
   */
  const dateString = String(dateValue);

  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    const [year, month, day] =
      dateString.split("-").map(Number);

    const date = new Date(
      year,
      month - 1,
      day
    );

    return DAYS[date.getDay()];
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return DAYS[date.getDay()];
}

/* =========================================
   POSTING TIME HELPERS
========================================= */

export function parsePostingHour(postingTime) {
  if (!postingTime) {
    return null;
  }

  const value = String(postingTime).trim();

  /*
   * Supports:
   * 19:30
   * 07:45
   */
  const match = value.match(
    /^(\d{1,2}):(\d{2})/
  );

  if (!match) {
    return null;
  }

  const hour = Number(match[1]);

  if (hour < 0 || hour > 23) {
    return null;
  }

  return hour;
}

export function formatHour(hour) {
  const normalized =
    ((hour % 24) + 24) % 24;

  const period =
    normalized >= 12 ? "PM" : "AM";

  const displayHour =
    normalized % 12 || 12;

  return `${displayHour}:00 ${period}`;
}

export function formatTimeRange(startHour) {
  const endHour =
    (startHour + 2) % 24;

  return `${formatHour(
    startHour
  )} – ${formatHour(endHour)}`;
}

/* =========================================
   NORMALIZED PERFORMANCE
========================================= */

function calculateGroupScore(
  averageReach,
  averageEngagementRate,
  maxReach,
  maxEngagementRate
) {
  const reachScore =
    maxReach > 0
      ? averageReach / maxReach
      : 0;

  const engagementScore =
    maxEngagementRate > 0
      ? averageEngagementRate /
        maxEngagementRate
      : 0;

  /*
   * Reach gets slightly more weight because
   * this product is primarily Reach Intelligence.
   */
  return (
    reachScore * 0.6 +
    engagementScore * 0.4
  );
}

/* =========================================
   BEST POSTING DAY
========================================= */

export function findBestPostingDay(
  content = [],
  options = {}
) {
  const minimumTotalPosts =
    options.minimumTotalPosts ?? 5;

  const minimumPostsPerGroup =
    options.minimumPostsPerGroup ?? 2;

  const usableContent = content.filter(
    (item) => getDayName(item?.date)
  );

  if (
    usableContent.length <
    minimumTotalPosts
  ) {
    return {
      available: false,
      reason: "insufficient-total-data",
      minimumTotalPosts,
      minimumPostsPerGroup,
      analyzedPosts: usableContent.length,
      label:
        "Not enough data yet",
      description:
        `Add at least ${minimumTotalPosts} posts to identify your best posting day.`,
      bestDay: null,
      averageReach: 0,
      averageEngagementRate: 0,
      postCount: 0,
      groups: [],
    };
  }

  const groups = DAYS.map((day) => {
    const posts = usableContent.filter(
      (item) =>
        getDayName(item.date) === day
    );

    if (
      posts.length <
      minimumPostsPerGroup
    ) {
      return null;
    }

    return {
      day,
      posts,
      postCount: posts.length,
      averageReach:
        calculateAverageReach(posts),
      averageEngagementRate:
        calculateAverageEngagementRate(
          posts
        ),
    };
  }).filter(Boolean);

  if (!groups.length) {
    return {
      available: false,
      reason: "insufficient-group-data",
      minimumTotalPosts,
      minimumPostsPerGroup,
      analyzedPosts: usableContent.length,
      label:
        "Not enough data yet",
      description:
        `Each day needs at least ${minimumPostsPerGroup} posts before it can be compared.`,
      bestDay: null,
      averageReach: 0,
      averageEngagementRate: 0,
      postCount: 0,
      groups: [],
    };
  }

  const maxReach = Math.max(
    ...groups.map(
      (group) => group.averageReach
    )
  );

  const maxEngagementRate = Math.max(
    ...groups.map(
      (group) =>
        group.averageEngagementRate
    )
  );

  const scoredGroups = groups
    .map((group) => ({
      ...group,
      score: calculateGroupScore(
        group.averageReach,
        group.averageEngagementRate,
        maxReach,
        maxEngagementRate
      ),
    }))
    .sort(
      (a, b) => b.score - a.score
    );

  const best = scoredGroups[0];

  return {
    available: true,
    reason: null,
    minimumTotalPosts,
    minimumPostsPerGroup,
    analyzedPosts: usableContent.length,
    label: best.day,
    description:
      "Based on your historical content performance.",
    bestDay: best.day,
    averageReach: best.averageReach,
    averageEngagementRate:
      best.averageEngagementRate,
    postCount: best.postCount,
    score: best.score,
    groups: scoredGroups,
  };
}

/* =========================================
   BEST POSTING TIME
========================================= */

export function findBestPostingTime(
  content = [],
  options = {}
) {
  const minimumTotalPosts =
    options.minimumTotalPosts ?? 5;

  const minimumPostsPerGroup =
    options.minimumPostsPerGroup ?? 2;

  const usableContent = content.filter(
    (item) =>
      parsePostingHour(item?.postingTime) !==
      null
  );

  if (
    usableContent.length <
    minimumTotalPosts
  ) {
    return {
      available: false,
      reason: "insufficient-total-data",
      minimumTotalPosts,
      minimumPostsPerGroup,
      analyzedPosts: usableContent.length,
      label:
        "Not enough data yet",
      description:
        `Add at least ${minimumTotalPosts} posts with posting times to identify your best time.`,
      bestTime: null,
      averageReach: 0,
      averageEngagementRate: 0,
      postCount: 0,
      groups: [],
    };
  }

  /*
   * Two-hour windows:
   *
   * 00–02
   * 02–04
   * 04–06
   * ...
   * 22–00
   */
  const groups = [];

  for (
    let startHour = 0;
    startHour < 24;
    startHour += 2
  ) {
    const posts = usableContent.filter(
      (item) => {
        const hour =
          parsePostingHour(
            item.postingTime
          );

        return (
          hour >= startHour &&
          hour < startHour + 2
        );
      }
    );

    if (
      posts.length <
      minimumPostsPerGroup
    ) {
      continue;
    }

    groups.push({
      startHour,
      label:
        formatTimeRange(startHour),
      posts,
      postCount: posts.length,
      averageReach:
        calculateAverageReach(posts),
      averageEngagementRate:
        calculateAverageEngagementRate(
          posts
        ),
    });
  }

  if (!groups.length) {
    return {
      available: false,
      reason: "insufficient-group-data",
      minimumTotalPosts,
      minimumPostsPerGroup,
      analyzedPosts: usableContent.length,
      label:
        "Not enough data yet",
      description:
        `Each time window needs at least ${minimumPostsPerGroup} posts before it can be compared.`,
      bestTime: null,
      averageReach: 0,
      averageEngagementRate: 0,
      postCount: 0,
      groups: [],
    };
  }

  const maxReach = Math.max(
    ...groups.map(
      (group) => group.averageReach
    )
  );

  const maxEngagementRate = Math.max(
    ...groups.map(
      (group) =>
        group.averageEngagementRate
    )
  );

  const scoredGroups = groups
    .map((group) => ({
      ...group,
      score: calculateGroupScore(
        group.averageReach,
        group.averageEngagementRate,
        maxReach,
        maxEngagementRate
      ),
    }))
    .sort(
      (a, b) => b.score - a.score
    );

  const best = scoredGroups[0];

  return {
    available: true,
    reason: null,
    minimumTotalPosts,
    minimumPostsPerGroup,
    analyzedPosts: usableContent.length,
    label: best.label,
    description:
      "Based on your historical content performance.",
    bestTime: best.label,
    averageReach: best.averageReach,
    averageEngagementRate:
      best.averageEngagementRate,
    postCount: best.postCount,
    score: best.score,
    groups: scoredGroups,
  };
}

/* =========================================
   BEST DAY + TIME COMBINATION
========================================= */

export function findBestPostingSlot(
  content = [],
  options = {}
) {
  const minimumPosts =
    options.minimumPosts ?? 2;

  const groups = {};

  content.forEach((item) => {
    const day = getDayName(item?.date);
    const hour = parsePostingHour(
      item?.postingTime
    );

    if (!day || hour === null) {
      return;
    }

    const startHour =
      Math.floor(hour / 2) * 2;

    const key = `${day}-${startHour}`;

    if (!groups[key]) {
      groups[key] = {
        day,
        startHour,
        posts: [],
      };
    }

    groups[key].posts.push(item);
  });

  const candidates = Object.values(
    groups
  ).filter(
    (group) =>
      group.posts.length >= minimumPosts
  );

  if (!candidates.length) {
    return {
      available: false,
      label: "Not enough data yet",
      description:
        `A day/time combination needs at least ${minimumPosts} posts.`,
      day: null,
      time: null,
      postCount: 0,
    };
  }

  const maxReach = Math.max(
    ...candidates.map((group) =>
      calculateAverageReach(group.posts)
    )
  );

  const maxEngagementRate = Math.max(
    ...candidates.map((group) =>
      calculateAverageEngagementRate(
        group.posts
      )
    )
  );

  const scored = candidates
    .map((group) => ({
      ...group,
      averageReach:
        calculateAverageReach(
          group.posts
        ),
      averageEngagementRate:
        calculateAverageEngagementRate(
          group.posts
        ),
    }))
    .map((group) => ({
      ...group,
      score: calculateGroupScore(
        group.averageReach,
        group.averageEngagementRate,
        maxReach,
        maxEngagementRate
      ),
    }))
    .sort(
      (a, b) => b.score - a.score
    );

  const best = scored[0];

  return {
    available: true,
    label: `${best.day} • ${formatTimeRange(
      best.startHour
    )}`,
    description:
      "Your strongest observed day/time combination.",
    day: best.day,
    time: formatTimeRange(
      best.startHour
    ),
    postCount: best.posts.length,
    averageReach: best.averageReach,
    averageEngagementRate:
      best.averageEngagementRate,
    score: best.score,
  };
}
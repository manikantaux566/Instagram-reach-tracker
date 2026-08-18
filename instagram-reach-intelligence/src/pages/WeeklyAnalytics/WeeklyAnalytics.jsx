import {
    ArrowDown,
    ArrowUp,
    BarChart3,
    CalendarDays,
    Eye,
    Heart,
    MessageCircle,
    Share2,
    Sparkles,
    Users,
  } from "lucide-react";
  
  import { useMemo } from "react";
  import { useContent } from "../../context/ContentContext";
  import { useAccounts } from "../../context/AccountContext";
  
  import "./WeeklyAnalytics.css";
  
  function formatNumber(value = 0) {
    return new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(Number(value) || 0);
  }
  
  function getDateValue(item) {
    if (!item?.date) return null;
  
    const date = new Date(item.date);
  
    if (Number.isNaN(date.getTime())) return null;
  
    return date;
  }
  
  function startOfWeek(date) {
    const result = new Date(date);
    const day = result.getDay();
  
    const difference = day === 0 ? -6 : 1 - day;
  
    result.setDate(result.getDate() + difference);
    result.setHours(0, 0, 0, 0);
  
    return result;
  }
  
  function endOfWeek(date) {
    const result = new Date(date);
    result.setDate(result.getDate() + 6);
    result.setHours(23, 59, 59, 999);
  
    return result;
  }
  
  function isSameWeek(date, referenceDate) {
    if (!date) return false;
  
    const start = startOfWeek(referenceDate);
    const end = endOfWeek(referenceDate);
  
    return date >= start && date <= end;
  }
  
  function isPreviousWeek(date, referenceDate) {
    if (!date) return false;
  
    const currentStart = startOfWeek(referenceDate);
  
    const previousStart = new Date(currentStart);
    previousStart.setDate(previousStart.getDate() - 7);
  
    const previousEnd = new Date(currentStart);
    previousEnd.setMilliseconds(-1);
  
    return date >= previousStart && date <= previousEnd;
  }
  
  function sumMetric(items, key) {
    return items.reduce(
      (total, item) => total + (Number(item[key]) || 0),
      0
    );
  }
  
  function getEngagement(item) {
    return (
      (Number(item.likes) || 0) +
      (Number(item.comments) || 0) +
      (Number(item.shares) || 0) +
      (Number(item.saves) || 0)
    );
  }
  
  function getEngagementRate(items) {
    const reach = sumMetric(items, "reach");
  
    if (!reach) return 0;
  
    const engagement = items.reduce(
      (total, item) => total + getEngagement(item),
      0
    );
  
    return (engagement / reach) * 100;
  }
  
  function formatDateRange(start, end) {
    if (!start || !end) return "";
  
    const startText = start.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
  
    const endText = end.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  
    return `${startText} – ${endText}`;
  }
  
  function ChangeIndicator({ current, previous }) {
    if (!previous && !current) {
      return (
        <span className="weekly-change neutral">
          No change
        </span>
      );
    }
  
    if (!previous) {
      return (
        <span className="weekly-change positive">
          <ArrowUp size={11} />
          New
        </span>
      );
    }
  
    const change = ((current - previous) / previous) * 100;
  
    if (Math.abs(change) < 0.1) {
      return (
        <span className="weekly-change neutral">
          No change
        </span>
      );
    }
  
    const positive = change > 0;
  
    return (
      <span
        className={`weekly-change ${
          positive ? "positive" : "negative"
        }`}
      >
        {positive ? (
          <ArrowUp size={11} />
        ) : (
          <ArrowDown size={11} />
        )}
  
        {Math.abs(change).toFixed(1)}%
      </span>
    );
  }
  
  function WeeklyAnalytics() {
    const { content } = useContent();
    const { activeAccount } = useAccounts();
  
    const today = useMemo(() => new Date(), []);
  
    const currentWeekContent = useMemo(
      () =>
        content.filter((item) =>
          isSameWeek(getDateValue(item), today)
        ),
      [content, today]
    );
  
    const previousWeekContent = useMemo(
      () =>
        content.filter((item) =>
          isPreviousWeek(getDateValue(item), today)
        ),
      [content, today]
    );
  
    const currentStart = startOfWeek(today);
    const currentEnd = endOfWeek(today);
  
    const metrics = useMemo(() => {
      const currentReach = sumMetric(
        currentWeekContent,
        "reach"
      );
  
      const previousReach = sumMetric(
        previousWeekContent,
        "reach"
      );
  
      const currentLikes = sumMetric(
        currentWeekContent,
        "likes"
      );
  
      const previousLikes = sumMetric(
        previousWeekContent,
        "likes"
      );
  
      const currentComments = sumMetric(
        currentWeekContent,
        "comments"
      );
  
      const previousComments = sumMetric(
        previousWeekContent,
        "comments"
      );
  
      const currentShares = sumMetric(
        currentWeekContent,
        "shares"
      );
  
      const previousShares = sumMetric(
        previousWeekContent,
        "shares"
      );
  
      const currentViews = sumMetric(
        currentWeekContent,
        "views"
      );
  
      const previousViews = sumMetric(
        previousWeekContent,
        "views"
      );
  
      const currentFollowers = sumMetric(
        currentWeekContent,
        "followersGained"
      );
  
      const previousFollowers = sumMetric(
        previousWeekContent,
        "followersGained"
      );
  
      return {
        reach: currentReach,
        previousReach,
  
        likes: currentLikes,
        previousLikes,
  
        comments: currentComments,
        previousComments,
  
        shares: currentShares,
        previousShares,
  
        views: currentViews,
        previousViews,
  
        followers: currentFollowers,
        previousFollowers,
  
        engagementRate:
          getEngagementRate(currentWeekContent),
  
        previousEngagementRate:
          getEngagementRate(previousWeekContent),
      };
    }, [currentWeekContent, previousWeekContent]);
  
    const topContent = useMemo(() => {
      return [...currentWeekContent]
        .sort(
          (a, b) =>
            (Number(b.reach) || 0) -
            (Number(a.reach) || 0)
        )
        .slice(0, 5);
    }, [currentWeekContent]);
  
    const contentTypes = useMemo(() => {
      const map = {};
  
      currentWeekContent.forEach((item) => {
        const type = item.contentType || "Other";
  
        if (!map[type]) {
          map[type] = {
            type,
            posts: 0,
            reach: 0,
            engagement: 0,
          };
        }
  
        map[type].posts += 1;
        map[type].reach += Number(item.reach) || 0;
        map[type].engagement += getEngagement(item);
      });
  
      return Object.values(map).sort(
        (a, b) => b.reach - a.reach
      );
    }, [currentWeekContent]);
  
    const bestPost = topContent[0] || null;
  
    const bestType = contentTypes[0] || null;
  
    return (
      <section className="weekly-page">
        {/* HEADER */}
  
        <div className="weekly-header">
          <div>
            <span className="weekly-eyebrow">
              WEEKLY PERFORMANCE
            </span>
  
            <div className="weekly-title-row">
              <h2>Weekly Analytics</h2>
  
              {activeAccount && (
                <span className="weekly-account-pill">
                  @{activeAccount.username}
                </span>
              )}
            </div>
  
            <p>
              Understand how your Instagram performance changed
              this week.
            </p>
          </div>
  
          <div className="weekly-date-card">
            <CalendarDays size={15} />
  
            <div>
              <span>THIS WEEK</span>
              <strong>
                {formatDateRange(
                  currentStart,
                  currentEnd
                )}
              </strong>
            </div>
          </div>
        </div>
  
        {/* EMPTY STATE */}
  
        {currentWeekContent.length === 0 ? (
          <div className="weekly-empty">
            <div className="weekly-empty-icon">
              <BarChart3 size={24} />
            </div>
  
            <h3>No data for this week</h3>
  
            <p>
              Add content published this week to start
              generating weekly performance insights.
            </p>
          </div>
        ) : (
          <>
            {/* KPI GRID */}
  
            <div className="weekly-stat-grid">
              <div className="weekly-stat-card">
                <div className="weekly-stat-top">
                  <div className="weekly-stat-icon reach">
                    <Eye size={16} />
                  </div>
  
                  <ChangeIndicator
                    current={metrics.reach}
                    previous={metrics.previousReach}
                  />
                </div>
  
                <span>Total Reach</span>
  
                <strong>
                  {formatNumber(metrics.reach)}
                </strong>
  
                <small>
                  Previous week:{" "}
                  {formatNumber(metrics.previousReach)}
                </small>
              </div>
  
              <div className="weekly-stat-card">
                <div className="weekly-stat-top">
                  <div className="weekly-stat-icon likes">
                    <Heart size={16} />
                  </div>
  
                  <ChangeIndicator
                    current={metrics.likes}
                    previous={metrics.previousLikes}
                  />
                </div>
  
                <span>Likes</span>
  
                <strong>
                  {formatNumber(metrics.likes)}
                </strong>
  
                <small>
                  Previous week:{" "}
                  {formatNumber(metrics.previousLikes)}
                </small>
              </div>
  
              <div className="weekly-stat-card">
                <div className="weekly-stat-top">
                  <div className="weekly-stat-icon comments">
                    <MessageCircle size={16} />
                  </div>
  
                  <ChangeIndicator
                    current={metrics.comments}
                    previous={metrics.previousComments}
                  />
                </div>
  
                <span>Comments</span>
  
                <strong>
                  {formatNumber(metrics.comments)}
                </strong>
  
                <small>
                  Previous week:{" "}
                  {formatNumber(
                    metrics.previousComments
                  )}
                </small>
              </div>
  
              <div className="weekly-stat-card">
                <div className="weekly-stat-top">
                  <div className="weekly-stat-icon shares">
                    <Share2 size={16} />
                  </div>
  
                  <ChangeIndicator
                    current={metrics.shares}
                    previous={metrics.previousShares}
                  />
                </div>
  
                <span>Shares</span>
  
                <strong>
                  {formatNumber(metrics.shares)}
                </strong>
  
                <small>
                  Previous week:{" "}
                  {formatNumber(metrics.previousShares)}
                </small>
              </div>
  
              <div className="weekly-stat-card">
                <div className="weekly-stat-top">
                  <div className="weekly-stat-icon followers">
                    <Users size={16} />
                  </div>
  
                  <ChangeIndicator
                    current={metrics.followers}
                    previous={metrics.previousFollowers}
                  />
                </div>
  
                <span>Followers Gained</span>
  
                <strong>
                  {formatNumber(metrics.followers)}
                </strong>
  
                <small>
                  Previous week:{" "}
                  {formatNumber(
                    metrics.previousFollowers
                  )}
                </small>
              </div>
            </div>
  
            {/* PERFORMANCE OVERVIEW */}
  
            <div className="weekly-main-grid">
              <div className="weekly-panel">
                <div className="weekly-panel-header">
                  <div>
                    <span className="weekly-panel-eyebrow">
                      PERFORMANCE
                    </span>
  
                    <h3>Engagement Overview</h3>
                  </div>
  
                  <div className="weekly-engagement-value">
                    {metrics.engagementRate.toFixed(2)}%
                  </div>
                </div>
  
                <div className="weekly-progress">
                  <div
                    className="weekly-progress-fill"
                    style={{
                      width: `${Math.min(
                        metrics.engagementRate,
                        100
                      )}%`,
                    }}
                  />
                </div>
  
                <div className="weekly-comparison">
                  <span>
                    Previous week
                  </span>
  
                  <strong>
                    {metrics.previousEngagementRate.toFixed(
                      2
                    )}
                    %
                  </strong>
                </div>
  
                <div className="weekly-mini-grid">
                  <div>
                    <span>Posts</span>
                    <strong>
                      {currentWeekContent.length}
                    </strong>
                  </div>
  
                  <div>
                    <span>Views</span>
                    <strong>
                      {formatNumber(metrics.views)}
                    </strong>
                  </div>
  
                  <div>
                    <span>Engagement</span>
                    <strong>
                      {formatNumber(
                        currentWeekContent.reduce(
                          (total, item) =>
                            total + getEngagement(item),
                          0
                        )
                      )}
                    </strong>
                  </div>
                </div>
              </div>
  
              {/* BEST PERFORMER */}
  
              <div className="weekly-panel best-performer">
                <div className="weekly-panel-header">
                  <div>
                    <span className="weekly-panel-eyebrow">
                      TOP PERFORMER
                    </span>
  
                    <h3>Best Content</h3>
                  </div>
  
                  <Sparkles size={18} />
                </div>
  
                {bestPost ? (
                  <div className="best-content">
                    <div className="best-content-thumb">
                      {bestPost.contentType ===
                      "Reel"
                        ? "R"
                        : bestPost.contentType ===
                          "Carousel"
                        ? "C"
                        : "P"}
                    </div>
  
                    <div className="best-content-info">
                      <strong>
                        {bestPost.caption ||
                          "Untitled content"}
                      </strong>
  
                      <span>
                        {bestPost.contentType ||
                          "Content"}
                        {" • "}
                        {bestPost.category ||
                          "Uncategorized"}
                      </span>
  
                      <div className="best-content-stats">
                        <div>
                          <small>Reach</small>
                          <strong>
                            {formatNumber(
                              bestPost.reach
                            )}
                          </strong>
                        </div>
  
                        <div>
                          <small>Likes</small>
                          <strong>
                            {formatNumber(
                              bestPost.likes
                            )}
                          </strong>
                        </div>
  
                        <div>
                          <small>Engagement</small>
                          <strong>
                            {getEngagement(
                              bestPost
                            )}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="weekly-muted">
                    No top-performing content yet.
                  </p>
                )}
              </div>
            </div>
  
            {/* BOTTOM GRID */}
  
            <div className="weekly-bottom-grid">
              {/* TOP POSTS */}
  
              <div className="weekly-panel">
                <div className="weekly-panel-header">
                  <div>
                    <span className="weekly-panel-eyebrow">
                      CONTENT RANKING
                    </span>
  
                    <h3>Top Posts This Week</h3>
                  </div>
                </div>
  
                <div className="weekly-post-list">
                  {topContent.map((item, index) => (
                    <div
                      className="weekly-post-row"
                      key={item.id}
                    >
                      <span className="weekly-rank">
                        {String(index + 1).padStart(
                          2,
                          "0"
                        )}
                      </span>
  
                      <div className="weekly-post-thumb">
                        {item.contentType === "Reel"
                          ? "R"
                          : item.contentType ===
                            "Carousel"
                          ? "C"
                          : "P"}
                      </div>
  
                      <div className="weekly-post-info">
                        <strong>
                          {item.caption ||
                            "Untitled content"}
                        </strong>
  
                        <span>
                          {item.contentType ||
                            "Content"}
                        </span>
                      </div>
  
                      <div className="weekly-post-reach">
                        <small>REACH</small>
                        <strong>
                          {formatNumber(item.reach)}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
  
              {/* CONTENT TYPE */}
  
              <div className="weekly-panel">
                <div className="weekly-panel-header">
                  <div>
                    <span className="weekly-panel-eyebrow">
                      FORMAT ANALYSIS
                    </span>
  
                    <h3>Content Performance</h3>
                  </div>
                </div>
  
                {contentTypes.length > 0 ? (
                  <div className="weekly-type-list">
                    {contentTypes.map((item) => {
                      const maxReach =
                        contentTypes[0]?.reach || 1;
  
                      const percentage =
                        (item.reach / maxReach) * 100;
  
                      return (
                        <div
                          className="weekly-type-row"
                          key={item.type}
                        >
                          <div className="weekly-type-heading">
                            <strong>
                              {item.type}
                            </strong>
  
                            <span>
                              {item.posts}{" "}
                              {item.posts === 1
                                ? "post"
                                : "posts"}
                            </span>
                          </div>
  
                          <div className="weekly-type-bar">
                            <span
                              style={{
                                width: `${Math.min(
                                  percentage,
                                  100
                                )}%`,
                              }}
                            />
                          </div>
  
                          <div className="weekly-type-footer">
                            <span>
                              Reach
                            </span>
  
                            <strong>
                              {formatNumber(
                                item.reach
                              )}
                            </strong>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="weekly-muted">
                    Not enough format data yet.
                  </p>
                )}
              </div>
            </div>
  
            {/* AUTOMATIC SUMMARY */}
  
            <div className="weekly-insight-banner">
              <div className="weekly-insight-icon">
                <Sparkles size={18} />
              </div>
  
              <div>
                <span>WEEKLY SUMMARY</span>
  
                <h3>
                  {bestPost
                    ? `Your strongest post reached ${formatNumber(
                        bestPost.reach
                      )} people.`
                    : "Keep publishing to build your weekly history."}
                </h3>
  
                <p>
                  {bestType
                    ? `${bestType.type} is currently your strongest content format based on reach this week.`
                    : "Add more content to unlock format-level comparisons."}
                </p>
              </div>
            </div>
          </>
        )}
      </section>
    );
  }
  
  export default WeeklyAnalytics;
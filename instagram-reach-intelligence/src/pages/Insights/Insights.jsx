import {
    Activity,
    BarChart3,
    CalendarDays,
    Flame,
    Heart,
    Lightbulb,
    MessageCircle,
    Repeat2,
    TrendingUp,
    Users,
  } from "lucide-react";
  
  import { useMemo } from "react";
  import { useContent } from "../../context/ContentContext";
  import { useAccounts } from "../../context/AccountContext";
  
  import "./Insights.css";
  
  function formatNumber(value = 0) {
    return new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(Number(value) || 0);
  }
  
  function getEngagement(item) {
    return (
      (Number(item.likes) || 0) +
      (Number(item.comments) || 0) +
      (Number(item.shares) || 0) +
      (Number(item.saves) || 0)
    );
  }
  
  function getEngagementRate(item) {
    const reach = Number(item.reach) || 0;
  
    if (!reach) {
      return 0;
    }
  
    return (getEngagement(item) / reach) * 100;
  }
  
  function Insights() {
    const { content } = useContent();
    const { activeAccount } = useAccounts();
  
    const analytics = useMemo(() => {
      if (!content.length) {
        return {
          totalReach: 0,
          totalEngagement: 0,
          averageEngagement: 0,
          bestContent: null,
          bestType: "—",
          bestCategory: "—",
          totalLikes: 0,
          totalComments: 0,
          totalShares: 0,
          totalSaves: 0,
          reels: 0,
          images: 0,
          carousels: 0,
          stories: 0,
          averageReach: 0,
          recentPerformance: 0,
          recommendations: [],
        };
      }
  
      const totalReach = content.reduce(
        (sum, item) => sum + (Number(item.reach) || 0),
        0
      );
  
      const totalEngagement = content.reduce(
        (sum, item) => sum + getEngagement(item),
        0
      );
  
      const totalLikes = content.reduce(
        (sum, item) => sum + (Number(item.likes) || 0),
        0
      );
  
      const totalComments = content.reduce(
        (sum, item) => sum + (Number(item.comments) || 0),
        0
      );
  
      const totalShares = content.reduce(
        (sum, item) => sum + (Number(item.shares) || 0),
        0
      );
  
      const totalSaves = content.reduce(
        (sum, item) => sum + (Number(item.saves) || 0),
        0
      );
  
      const sortedByPerformance = [...content].sort(
        (a, b) =>
          getEngagementRate(b) -
          getEngagementRate(a)
      );
  
      const bestContent =
        sortedByPerformance[0] || null;
  
      const typeMap = {};
  
      content.forEach((item) => {
        const type = item.contentType || "Unknown";
  
        if (!typeMap[type]) {
          typeMap[type] = {
            count: 0,
            reach: 0,
            engagement: 0,
          };
        }
  
        typeMap[type].count += 1;
        typeMap[type].reach +=
          Number(item.reach) || 0;
        typeMap[type].engagement +=
          getEngagement(item);
      });
  
      let bestType = "—";
      let bestTypeRate = -1;
  
      Object.entries(typeMap).forEach(
        ([type, data]) => {
          const rate = data.reach
            ? (data.engagement / data.reach) * 100
            : 0;
  
          if (rate > bestTypeRate) {
            bestTypeRate = rate;
            bestType = type;
          }
        }
      );
  
      const categoryMap = {};
  
      content.forEach((item) => {
        const category =
          item.category || "Uncategorized";
  
        if (!categoryMap[category]) {
          categoryMap[category] = {
            count: 0,
            reach: 0,
            engagement: 0,
          };
        }
  
        categoryMap[category].count += 1;
        categoryMap[category].reach +=
          Number(item.reach) || 0;
        categoryMap[category].engagement +=
          getEngagement(item);
      });
  
      let bestCategory = "—";
      let bestCategoryRate = -1;
  
      Object.entries(categoryMap).forEach(
        ([category, data]) => {
          const rate = data.reach
            ? (data.engagement / data.reach) * 100
            : 0;
  
          if (rate > bestCategoryRate) {
            bestCategoryRate = rate;
            bestCategory = category;
          }
        }
      );
  
      const sortedByDate = [...content].sort(
        (a, b) =>
          new Date(b.date || b.createdAt || 0) -
          new Date(a.date || a.createdAt || 0)
      );
  
      const recentItems = sortedByDate.slice(0, 5);
  
      const recentPerformance =
        recentItems.length > 0
          ? recentItems.reduce(
              (sum, item) =>
                sum + getEngagementRate(item),
              0
            ) / recentItems.length
          : 0;
  
      const reels = content.filter(
        (item) => item.contentType === "Reel"
      ).length;
  
      const images = content.filter(
        (item) => item.contentType === "Image"
      ).length;
  
      const carousels = content.filter(
        (item) => item.contentType === "Carousel"
      ).length;
  
      const stories = content.filter(
        (item) => item.contentType === "Story"
      ).length;
  
      const recommendations = [];
  
      if (bestType !== "—") {
        recommendations.push({
          icon: BarChart3,
          title: `${bestType}s are performing best`,
          text: `Your ${bestType.toLowerCase()} content currently has the strongest engagement rate.`,
          type: "positive",
        });
      }
  
      if (bestCategory !== "—") {
        recommendations.push({
          icon: Flame,
          title: `${bestCategory} is your strongest category`,
          text: `This category is generating the highest engagement relative to reach.`,
          type: "warning",
        });
      }
  
      if (bestContent) {
        recommendations.push({
          icon: TrendingUp,
          title: "You have a clear top performer",
          text: `Your best post has a ${getEngagementRate(
            bestContent
          ).toFixed(2)}% engagement rate.`,
          type: "info",
        });
      }
  
      if (recentPerformance > 0) {
        recommendations.push({
          icon: Activity,
          title: "Recent performance tracked",
          text: `Your latest ${recentItems.length} posts average ${recentPerformance.toFixed(
            2
          )}% engagement.`,
          type: "neutral",
        });
      }
  
      return {
        totalReach,
        totalEngagement,
        averageEngagement:
          totalReach > 0
            ? (totalEngagement / totalReach) * 100
            : 0,
        bestContent,
        bestType,
        bestCategory,
        totalLikes,
        totalComments,
        totalShares,
        totalSaves,
        reels,
        images,
        carousels,
        stories,
        averageReach:
          content.length > 0
            ? totalReach / content.length
            : 0,
        recentPerformance,
        recommendations,
      };
    }, [content]);
  
    if (!activeAccount) {
      return (
        <section className="insights-page">
          <div className="insights-empty">
            <div className="insights-empty-icon">
              <Users size={22} />
            </div>
  
            <span className="eyebrow">
              INTELLIGENCE ENGINE
            </span>
  
            <h2>Select an account</h2>
  
            <p>
              Add or select an Instagram account from the
              account switcher to generate performance
              insights.
            </p>
          </div>
        </section>
      );
    }
  
    if (!content.length) {
      return (
        <section className="insights-page">
          <div className="insights-heading">
            <div>
              <span className="eyebrow">
                INTELLIGENCE ENGINE
              </span>
  
              <h2>Insights</h2>
  
              <p>
                Performance intelligence for{" "}
                <strong>
                  @{activeAccount.username}
                </strong>
              </p>
            </div>
          </div>
  
          <div className="insights-empty">
            <div className="insights-empty-icon">
              <Lightbulb size={22} />
            </div>
  
            <h3>Build your data history first</h3>
  
            <p>
              Add content records to unlock performance
              patterns, top-performing content, engagement
              trends, and actionable recommendations.
            </p>
          </div>
        </section>
      );
    }
  
    return (
      <section className="insights-page">
        {/* HEADER */}
  
        <div className="insights-heading">
          <div>
            <span className="eyebrow">
              INTELLIGENCE ENGINE
            </span>
  
            <h2>Insights</h2>
  
            <p>
              Performance intelligence for{" "}
              <strong>
                @{activeAccount.username}
              </strong>
            </p>
          </div>
  
          <div className="insights-account-badge">
            <span>
              {activeAccount.username
                .charAt(0)
                .toUpperCase()}
            </span>
  
            @{activeAccount.username}
          </div>
        </div>
  
        {/* OVERVIEW */}
  
        <div className="insights-stat-grid">
          <div className="insight-stat-card">
            <div className="insight-stat-icon reach">
              <Users size={17} />
            </div>
  
            <div>
              <span>TOTAL REACH</span>
              <strong>
                {formatNumber(
                  analytics.totalReach
                )}
              </strong>
            </div>
          </div>
  
          <div className="insight-stat-card">
            <div className="insight-stat-icon engagement">
              <Activity size={17} />
            </div>
  
            <div>
              <span>ENGAGEMENT RATE</span>
              <strong>
                {analytics.averageEngagement.toFixed(
                  2
                )}
                %
              </strong>
            </div>
          </div>
  
          <div className="insight-stat-card">
            <div className="insight-stat-icon likes">
              <Heart size={17} />
            </div>
  
            <div>
              <span>TOTAL LIKES</span>
              <strong>
                {formatNumber(
                  analytics.totalLikes
                )}
              </strong>
            </div>
          </div>
  
          <div className="insight-stat-card">
            <div className="insight-stat-icon comments">
              <MessageCircle size={17} />
            </div>
  
            <div>
              <span>COMMENTS</span>
              <strong>
                {formatNumber(
                  analytics.totalComments
                )}
              </strong>
            </div>
          </div>
  
          <div className="insight-stat-card">
            <div className="insight-stat-icon shares">
              <Repeat2 size={17} />
            </div>
  
            <div>
              <span>SHARES</span>
              <strong>
                {formatNumber(
                  analytics.totalShares
                )}
              </strong>
            </div>
          </div>
        </div>
  
        {/* MAIN INSIGHT GRID */}
  
        <div className="insights-main-grid">
          <div className="insights-card performance-card">
            <div className="insights-card-header">
              <div>
                <span className="insights-card-eyebrow">
                  TOP PERFORMANCE
                </span>
  
                <h3>Best performing content</h3>
              </div>
  
              <div className="insights-header-icon">
                <TrendingUp size={16} />
              </div>
            </div>
  
            {analytics.bestContent ? (
              <div className="best-content">
                <div className="best-content-thumb">
                  {analytics.bestContent.contentType ===
                  "Reel"
                    ? "R"
                    : analytics.bestContent
                        .contentType === "Carousel"
                    ? "C"
                    : "P"}
                </div>
  
                <div className="best-content-info">
                  <strong>
                    {analytics.bestContent.caption ||
                      "Untitled content"}
                  </strong>
  
                  <span>
                    {analytics.bestContent.category ||
                      "Uncategorized"}
                  </span>
  
                  <div className="best-content-meta">
                    <span>
                      <Users size={12} />
                      {formatNumber(
                        analytics.bestContent
                          .reach
                      )}{" "}
                      reach
                    </span>
  
                    <span>
                      <Heart size={12} />
                      {formatNumber(
                        analytics.bestContent
                          .likes
                      )}
                    </span>
  
                    <span>
                      <MessageCircle size={12} />
                      {formatNumber(
                        analytics.bestContent
                          .comments
                      )}
                    </span>
                  </div>
                </div>
  
                <div className="best-rate">
                  <strong>
                    {getEngagementRate(
                      analytics.bestContent
                    ).toFixed(2)}
                    %
                  </strong>
  
                  <span>ENGAGEMENT</span>
                </div>
              </div>
            ) : (
              <div className="insights-card-empty">
                No performance data available.
              </div>
            )}
          </div>
  
          <div className="insights-card">
            <div className="insights-card-header">
              <div>
                <span className="insights-card-eyebrow">
                  CONTENT MIX
                </span>
  
                <h3>What you publish</h3>
              </div>
  
              <div className="insights-header-icon">
                <BarChart3 size={16} />
              </div>
            </div>
  
            <div className="content-mix-list">
              <div>
                <span>
                  <i className="mix-dot reel" />
                  Reels
                </span>
                <strong>{analytics.reels}</strong>
              </div>
  
              <div>
                <span>
                  <i className="mix-dot image" />
                  Images
                </span>
                <strong>{analytics.images}</strong>
              </div>
  
              <div>
                <span>
                  <i className="mix-dot carousel" />
                  Carousels
                </span>
                <strong>
                  {analytics.carousels}
                </strong>
              </div>
  
              <div>
                <span>
                  <i className="mix-dot story" />
                  Stories
                </span>
                <strong>{analytics.stories}</strong>
              </div>
            </div>
          </div>
        </div>
  
        {/* PATTERNS */}
  
        <div className="insights-section-title">
          <div>
            <span className="eyebrow">DETECTED PATTERNS</span>
            <h3>What your data is telling you</h3>
          </div>
  
          <span className="insights-record-count">
            {content.length} records analyzed
          </span>
        </div>
  
        <div className="pattern-grid">
          <div className="pattern-card">
            <div className="pattern-icon purple">
              <BarChart3 size={17} />
            </div>
  
            <div>
              <span>BEST CONTENT TYPE</span>
              <strong>{analytics.bestType}</strong>
              <p>
                Highest engagement efficiency across
                your recorded content.
              </p>
            </div>
          </div>
  
          <div className="pattern-card">
            <div className="pattern-icon orange">
              <Flame size={17} />
            </div>
  
            <div>
              <span>BEST CATEGORY</span>
              <strong>{analytics.bestCategory}</strong>
              <p>
                Category producing the strongest
                engagement relative to reach.
              </p>
            </div>
          </div>
  
          <div className="pattern-card">
            <div className="pattern-icon blue">
              <Users size={17} />
            </div>
  
            <div>
              <span>AVERAGE REACH</span>
              <strong>
                {formatNumber(
                  analytics.averageReach
                )}
              </strong>
              <p>
                Average reach generated per content
                record.
              </p>
            </div>
          </div>
  
          <div className="pattern-card">
            <div className="pattern-icon green">
              <CalendarDays size={17} />
            </div>
  
            <div>
              <span>RECENT ENGAGEMENT</span>
              <strong>
                {analytics.recentPerformance.toFixed(
                  2
                )}
                %
              </strong>
              <p>
                Average engagement rate across your
                latest recorded posts.
              </p>
            </div>
          </div>
        </div>
  
        {/* RECOMMENDATIONS */}
  
        <div className="insights-section-title recommendations-title">
          <div>
            <span className="eyebrow">
              ACTIONABLE INTELLIGENCE
            </span>
            <h3>Recommendations</h3>
          </div>
        </div>
  
        <div className="recommendation-grid">
          {analytics.recommendations.map(
            (recommendation, index) => {
              const Icon = recommendation.icon;
  
              return (
                <div
                  className={`recommendation-card ${recommendation.type}`}
                  key={`${recommendation.title}-${index}`}
                >
                  <div className="recommendation-icon">
                    <Icon size={16} />
                  </div>
  
                  <div>
                    <strong>
                      {recommendation.title}
                    </strong>
  
                    <p>
                      {recommendation.text}
                    </p>
                  </div>
                </div>
              );
            }
          )}
        </div>
  
        {/* FOOTER */}
  
        <div className="insights-footer">
          <span>
            Analysis based on{" "}
            <strong>{content.length}</strong>{" "}
            content records
          </span>
  
          <span>
            Local analytics • No Instagram API required
          </span>
        </div>
      </section>
    );
  }
  
  export default Insights;
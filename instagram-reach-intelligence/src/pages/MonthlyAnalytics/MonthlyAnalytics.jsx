import {
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    CalendarDays,
    Heart,
    MessageCircle,
    Share2,
    Users,
    Eye,
    TrendingUp,
  } from "lucide-react";
  import { useMemo } from "react";
  
  import { useContent } from "../../context/ContentContext";
  import { useAccounts } from "../../context/AccountContext";
  
  import "./MonthlyAnalytics.css";
  
  function formatNumber(value = 0) {
    return new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(Number(value) || 0);
  }
  
  function getMonthKey(date) {
    if (!date) return "";
  
    const parsed = new Date(date);
  
    if (Number.isNaN(parsed.getTime())) return "";
  
    return `${parsed.getFullYear()}-${String(
      parsed.getMonth() + 1
    ).padStart(2, "0")}`;
  }
  
  function formatMonth(monthKey) {
    if (!monthKey) return "No month";
  
    const [year, month] = monthKey.split("-");
  
    return new Date(
      Number(year),
      Number(month) - 1,
      1
    ).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  }
  
  function sum(items, field) {
    return items.reduce(
      (total, item) => total + (Number(item[field]) || 0),
      0
    );
  }
  
  function engagementRate(items) {
    const reach = sum(items, "reach");
  
    if (!reach) return 0;
  
    const engagement =
      sum(items, "likes") +
      sum(items, "comments") +
      sum(items, "shares") +
      sum(items, "saves");
  
    return (engagement / reach) * 100;
  }
  
  function StatCard({
    icon,
    label,
    value,
    change,
    positive = true,
    className = "",
  }) {
    return (
      <div className={`monthly-stat-card ${className}`}>
        <div className="monthly-stat-icon">{icon}</div>
  
        <div className="monthly-stat-content">
          <span>{label}</span>
  
          <strong>{value}</strong>
  
          {change !== null && change !== undefined && (
            <small
              className={
                positive
                  ? "monthly-change positive"
                  : "monthly-change negative"
              }
            >
              {positive ? (
                <ArrowUpRight size={12} />
              ) : (
                <ArrowDownRight size={12} />
              )}
  
              {Math.abs(change).toFixed(1)}% vs previous month
            </small>
          )}
        </div>
      </div>
    );
  }
  
  function MonthlyAnalytics() {
    const { content } = useContent();
    const { activeAccount } = useAccounts();
  
    const monthlyData = useMemo(() => {
      const grouped = {};
  
      content.forEach((item) => {
        const key = getMonthKey(item.date);
  
        if (!key) return;
  
        if (!grouped[key]) {
          grouped[key] = [];
        }
  
        grouped[key].push(item);
      });
  
      return Object.entries(grouped)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([month, items]) => ({
          month,
          items,
          posts: items.length,
          reach: sum(items, "reach"),
          views: sum(items, "views"),
          impressions: sum(items, "impressions"),
          likes: sum(items, "likes"),
          comments: sum(items, "comments"),
          shares: sum(items, "shares"),
          saves: sum(items, "saves"),
          followers: sum(items, "followersGained"),
          engagement: engagementRate(items),
        }));
    }, [content]);
  
    const currentMonth = monthlyData[0] || null;
    const previousMonth = monthlyData[1] || null;
  
    const calculateChange = (current, previous) => {
      if (!previous || !previous) return null;
  
      if (Number(previous) === 0) {
        return Number(current) > 0 ? 100 : 0;
      }
  
      return (
        ((Number(current) - Number(previous)) /
          Number(previous)) *
        100
      );
    };
  
    const changes = {
      reach: calculateChange(
        currentMonth?.reach || 0,
        previousMonth?.reach || 0
      ),
      views: calculateChange(
        currentMonth?.views || 0,
        previousMonth?.views || 0
      ),
      likes: calculateChange(
        currentMonth?.likes || 0,
        previousMonth?.likes || 0
      ),
      followers: calculateChange(
        currentMonth?.followers || 0,
        previousMonth?.followers || 0
      ),
    };
  
    const bestContent = useMemo(() => {
      if (!currentMonth?.items?.length) return null;
  
      return [...currentMonth.items].sort(
        (a, b) =>
          (Number(b.reach) || 0) -
          (Number(a.reach) || 0)
      )[0];
    }, [currentMonth]);
  
    const typeBreakdown = useMemo(() => {
      if (!currentMonth?.items?.length) return [];
  
      const grouped = {};
  
      currentMonth.items.forEach((item) => {
        const type = item.contentType || "Other";
  
        if (!grouped[type]) {
          grouped[type] = {
            type,
            posts: 0,
            reach: 0,
            likes: 0,
          };
        }
  
        grouped[type].posts += 1;
        grouped[type].reach += Number(item.reach) || 0;
        grouped[type].likes += Number(item.likes) || 0;
      });
  
      return Object.values(grouped).sort(
        (a, b) => b.reach - a.reach
      );
    }, [currentMonth]);
  
    if (!activeAccount) {
      return (
        <section className="monthly-page">
          <div className="monthly-empty-state">
            <div className="monthly-empty-icon">
              <Users size={24} />
            </div>
  
            <h2>Select an account</h2>
  
            <p>
              Add or select an Instagram account from the
              account switcher to view monthly analytics.
            </p>
          </div>
        </section>
      );
    }
  
    return (
      <section className="monthly-page">
        {/* HEADER */}
  
        <div className="monthly-heading">
          <div>
            <span className="monthly-eyebrow">
              PERFORMANCE HISTORY
            </span>
  
            <div className="monthly-title-row">
              <h2>Monthly Analytics</h2>
  
              <span className="monthly-account-pill">
                @{activeAccount.username}
              </span>
            </div>
  
            <p>
              Track how your Instagram performance changes
              month by month.
            </p>
          </div>
  
          <div className="monthly-period">
            <CalendarDays size={15} />
  
            <span>
              {currentMonth
                ? formatMonth(currentMonth.month)
                : "No data"}
            </span>
          </div>
        </div>
  
        {!currentMonth ? (
          <div className="monthly-empty-state">
            <div className="monthly-empty-icon">
              <BarChart3 size={24} />
            </div>
  
            <h2>No monthly data yet</h2>
  
            <p>
              Add content records with published dates to
              start building your monthly performance history.
            </p>
          </div>
        ) : (
          <>
            {/* CURRENT MONTH */}
  
            <div className="monthly-current-banner">
              <div>
                <span>CURRENT MONTH</span>
  
                <h3>
                  {formatMonth(currentMonth.month)}
                </h3>
  
                <p>
                  {currentMonth.posts}{" "}
                  {currentMonth.posts === 1
                    ? "post"
                    : "posts"}{" "}
                  recorded for this account.
                </p>
              </div>
  
              <div className="monthly-current-score">
                <TrendingUp size={17} />
  
                <strong>
                  {currentMonth.engagement.toFixed(2)}%
                </strong>
  
                <span>Engagement rate</span>
              </div>
            </div>
  
            {/* STAT GRID */}
  
            <div className="monthly-stat-grid">
              <StatCard
                icon={<Eye size={17} />}
                label="REACH"
                value={formatNumber(currentMonth.reach)}
                change={changes.reach}
                positive={(changes.reach ?? 0) >= 0}
                className="reach"
              />
  
              <StatCard
                icon={<BarChart3 size={17} />}
                label="VIEWS"
                value={formatNumber(currentMonth.views)}
                change={changes.views}
                positive={(changes.views ?? 0) >= 0}
                className="views"
              />
  
              <StatCard
                icon={<Heart size={17} />}
                label="LIKES"
                value={formatNumber(currentMonth.likes)}
                change={changes.likes}
                positive={(changes.likes ?? 0) >= 0}
                className="likes"
              />
  
              <StatCard
                icon={<MessageCircle size={17} />}
                label="COMMENTS"
                value={formatNumber(currentMonth.comments)}
                change={null}
                className="comments"
              />
  
              <StatCard
                icon={<Share2 size={17} />}
                label="SHARES"
                value={formatNumber(currentMonth.shares)}
                change={null}
                className="shares"
              />
  
              <StatCard
                icon={<Users size={17} />}
                label="FOLLOWERS GAINED"
                value={formatNumber(currentMonth.followers)}
                change={changes.followers}
                positive={(changes.followers ?? 0) >= 0}
                className="followers"
              />
            </div>
  
            {/* LOWER GRID */}
  
            <div className="monthly-main-grid">
              {/* MONTHLY HISTORY */}
  
              <div className="monthly-card history-card">
                <div className="monthly-card-header">
                  <div>
                    <span className="monthly-card-eyebrow">
                      HISTORY
                    </span>
  
                    <h3>Monthly performance</h3>
                  </div>
  
                  <BarChart3 size={17} />
                </div>
  
                <div className="monthly-history-list">
                  {monthlyData.map((month, index) => {
                    const previous =
                      monthlyData[index + 1];
  
                    const change = calculateChange(
                      month.reach,
                      previous?.reach || 0
                    );
  
                    const maxReach =
                      Math.max(
                        ...monthlyData.map(
                          (item) => item.reach
                        ),
                        1
                      );
  
                    const width =
                      (month.reach / maxReach) * 100;
  
                    return (
                      <div
                        className="monthly-history-item"
                        key={month.month}
                      >
                        <div className="monthly-history-top">
                          <div>
                            <strong>
                              {formatMonth(month.month)}
                            </strong>
  
                            <span>
                              {month.posts}{" "}
                              {month.posts === 1
                                ? "post"
                                : "posts"}
                            </span>
                          </div>
  
                          <div className="monthly-history-value">
                            <strong>
                              {formatNumber(month.reach)}
                            </strong>
  
                            {change !== null && (
                              <small
                                className={
                                  change >= 0
                                    ? "positive"
                                    : "negative"
                                }
                              >
                                {change >= 0 ? "+" : ""}
                                {change.toFixed(1)}%
                              </small>
                            )}
                          </div>
                        </div>
  
                        <div className="monthly-progress">
                          <div
                            style={{
                              width: `${Math.max(
                                width,
                                3
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
  
              {/* CONTENT MIX */}
  
              <div className="monthly-card">
                <div className="monthly-card-header">
                  <div>
                    <span className="monthly-card-eyebrow">
                      CONTENT MIX
                    </span>
  
                    <h3>What performed</h3>
                  </div>
  
                  <TrendingUp size={17} />
                </div>
  
                {typeBreakdown.length === 0 ? (
                  <div className="monthly-small-empty">
                    No content type data available.
                  </div>
                ) : (
                  <div className="monthly-type-list">
                    {typeBreakdown.map((item) => (
                      <div
                        className="monthly-type-item"
                        key={item.type}
                      >
                        <div className="monthly-type-info">
                          <span className="monthly-type-dot" />
  
                          <div>
                            <strong>
                              {item.type}
                            </strong>
  
                            <small>
                              {item.posts}{" "}
                              {item.posts === 1
                                ? "post"
                                : "posts"}
                            </small>
                          </div>
                        </div>
  
                        <div className="monthly-type-metrics">
                          <strong>
                            {formatNumber(item.reach)}
                          </strong>
  
                          <span>reach</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
  
            {/* BEST CONTENT */}
  
            {bestContent && (
              <div className="monthly-card monthly-best-content">
                <div className="monthly-card-header">
                  <div>
                    <span className="monthly-card-eyebrow">
                      TOP PERFORMER
                    </span>
  
                    <h3>Best content this month</h3>
                  </div>
  
                  <TrendingUp size={17} />
                </div>
  
                <div className="monthly-best-grid">
                  <div className="monthly-best-preview">
                    <span>
                      {bestContent.contentType ===
                      "Reel"
                        ? "R"
                        : bestContent.contentType ===
                          "Carousel"
                        ? "C"
                        : "P"}
                    </span>
                  </div>
  
                  <div className="monthly-best-info">
                    <h4>
                      {bestContent.caption ||
                        "Untitled content"}
                    </h4>
  
                    <p>
                      {bestContent.category ||
                        "Uncategorized"}
                    </p>
  
                    <div className="monthly-best-stats">
                      <div>
                        <span>REACH</span>
                        <strong>
                          {formatNumber(
                            bestContent.reach
                          )}
                        </strong>
                      </div>
  
                      <div>
                        <span>LIKES</span>
                        <strong>
                          {formatNumber(
                            bestContent.likes
                          )}
                        </strong>
                      </div>
  
                      <div>
                        <span>COMMENTS</span>
                        <strong>
                          {formatNumber(
                            bestContent.comments
                          )}
                        </strong>
                      </div>
  
                      <div>
                        <span>SHARES</span>
                        <strong>
                          {formatNumber(
                            bestContent.shares
                          )}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
  
            {/* FOOTER */}
  
            <div className="monthly-footer">
              <span>
                {monthlyData.length}{" "}
                {monthlyData.length === 1
                  ? "month"
                  : "months"}{" "}
                of analytics available
              </span>
  
              <span>
                Data stored locally for @{activeAccount.username}
              </span>
            </div>
          </>
        )}
      </section>
    );
  }
  
  export default MonthlyAnalytics;
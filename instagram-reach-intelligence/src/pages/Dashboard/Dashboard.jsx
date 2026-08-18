import {
    ArrowUpRight,
    BarChart3,
    CalendarDays,
    Clock3,
    Eye,
    Heart,
    MessageCircle,
    Share2,
    Trophy,
    Users,
  } from "lucide-react";
  
  import { Link } from "react-router-dom";
  import { useContent } from "../../context/ContentContext";
  import "./Dashboard.css";
  
  /* =========================================================
     HELPERS
  ========================================================= */
  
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
  
  function getPerformanceScore(item) {
    const reach = Number(item.reach) || 0;
    return getEngagement(item) + reach * 0.1;
  }
  
  function getContentName(item) {
    if (!item) return "Untitled content";
  
    return (
      String(item.contentName || "").trim() ||
      String(item.name || "").trim() ||
      String(item.title || "").trim() ||
      String(item.audio || "").trim() ||
      String(item.postId || "").trim() ||
      "Untitled content"
    );
  }
  
  /* =========================================================
     DATE
  ========================================================= */
  
  function getValidDate(item) {
    if (!item) return null;
  
    const source =
      item.date ||
      item.createdAt ||
      item.updatedAt;
  
    if (!source) return null;
  
    const date = new Date(source);
  
    return Number.isNaN(date.getTime())
      ? null
      : date;
  }
  
  function formatDate(date) {
    const parsed = getValidDate({ date });
  
    if (!parsed) return "—";
  
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }
  
  /* =========================================================
     POSTING TIME
  ========================================================= */
  
  function getPostingMinutes(item) {
    if (!item) return null;
  
    if (item.postingTime) {
      const value = String(item.postingTime);
  
      const match = value.match(
        /^(\d{1,2}):(\d{2})/
      );
  
      if (match) {
        const hours = Number(match[1]);
        const minutes = Number(match[2]);
  
        if (
          hours >= 0 &&
          hours <= 23 &&
          minutes >= 0 &&
          minutes <= 59
        ) {
          return hours * 60 + minutes;
        }
      }
    }
  
    if (item.createdAt) {
      const date = new Date(item.createdAt);
  
      if (!Number.isNaN(date.getTime())) {
        return (
          date.getHours() * 60 +
          date.getMinutes()
        );
      }
    }
  
    return null;
  }
  
  function formatMinutes(minutes) {
    if (
      minutes === null ||
      minutes === undefined
    ) {
      return "Not recorded";
    }
  
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
  
    const date = new Date();
  
    date.setHours(hours, mins, 0, 0);
  
    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    });
  }
  
  /* =========================================================
     DAY
  ========================================================= */
  
  function getPostingDay(item) {
    const date = getValidDate(item);
  
    if (!date) return null;
  
    return date.toLocaleDateString("en-IN", {
      weekday: "long",
    });
  }
  
  /* =========================================================
     BEST DAY
  ========================================================= */
  
  function calculateBestDay(content) {
    const groups = {};
  
    content.forEach((item) => {
      const day = getPostingDay(item);
  
      if (!day) return;
  
      if (!groups[day]) {
        groups[day] = {
          day,
          posts: 0,
          reach: 0,
          engagement: 0,
        };
      }
  
      groups[day].posts += 1;
  
      groups[day].reach +=
        Number(item.reach) || 0;
  
      groups[day].engagement +=
        getEngagement(item);
    });
  
    const rows = Object.values(groups);
  
    if (!rows.length) {
      return {
        available: false,
        bestDay: "Not enough data",
        averageReach: 0,
        averageEngagement: 0,
        posts: 0,
        rows: [],
      };
    }
  
    rows.forEach((row) => {
      row.averageReach =
        row.reach / row.posts;
  
      row.averageEngagement =
        row.engagement / row.posts;
  
      row.engagementRate =
        row.averageReach > 0
          ? (row.averageEngagement /
              row.averageReach) *
            100
          : 0;
    });
  
    rows.sort(
      (a, b) =>
        b.averageReach -
        a.averageReach
    );
  
    const best = rows[0];
  
    return {
      available: true,
      bestDay: best.day,
      averageReach: best.averageReach,
      averageEngagement:
        best.engagementRate,
      posts: best.posts,
      rows,
    };
  }
  
  /* =========================================================
     BEST TIME
  ========================================================= */
  
  function calculateBestTime(content) {
    const groups = {};
  
    content.forEach((item) => {
      const minutes =
        getPostingMinutes(item);
  
      if (minutes === null) return;
  
      const hour = Math.floor(
        minutes / 60
      );
  
      if (!groups[hour]) {
        groups[hour] = {
          hour,
          posts: 0,
          reach: 0,
          engagement: 0,
        };
      }
  
      groups[hour].posts += 1;
  
      groups[hour].reach +=
        Number(item.reach) || 0;
  
      groups[hour].engagement +=
        getEngagement(item);
    });
  
    const rows = Object.values(groups);
  
    if (!rows.length) {
      return {
        available: false,
        bestTime: "Not enough data",
        averageReach: 0,
        averageEngagement: 0,
        posts: 0,
        rows: [],
      };
    }
  
    rows.forEach((row) => {
      row.averageReach =
        row.reach / row.posts;
  
      row.averageEngagement =
        row.engagement / row.posts;
  
      row.engagementRate =
        row.averageReach > 0
          ? (row.averageEngagement /
              row.averageReach) *
            100
          : 0;
    });
  
    rows.sort(
      (a, b) =>
        b.averageReach -
        a.averageReach
    );
  
    const best = rows[0];
  
    return {
      available: true,
      bestTime: formatMinutes(
        best.hour * 60
      ),
      averageReach: best.averageReach,
      averageEngagement:
        best.engagementRate,
      posts: best.posts,
      rows,
    };
  }
  
  /* =========================================================
     REACH SHEET
  ========================================================= */
  
  function calculateReachSheet(content) {
    const groups = {};
  
    content.forEach((item) => {
      const day = getPostingDay(item);
  
      const minutes =
        getPostingMinutes(item);
  
      if (!day || minutes === null) {
        return;
      }
  
      const hour = Math.floor(
        minutes / 60
      );
  
      const key = `${day}-${hour}`;
  
      if (!groups[key]) {
        groups[key] = {
          day,
          hour,
          posts: 0,
          reach: 0,
          engagement: 0,
        };
      }
  
      groups[key].posts += 1;
  
      groups[key].reach +=
        Number(item.reach) || 0;
  
      groups[key].engagement +=
        getEngagement(item);
    });
  
    return Object.values(groups)
      .map((row) => ({
        ...row,
  
        averageReach:
          row.reach / row.posts,
  
        averageEngagement:
          row.engagement / row.posts,
  
        engagementRate:
          row.reach > 0
            ? (row.engagement /
                row.reach) *
              100
            : 0,
      }))
      .sort(
        (a, b) =>
          b.averageReach -
          a.averageReach
      );
  }
  
  /* =========================================================
     DASHBOARD
  ========================================================= */
  
  function Dashboard() {
    const { content = [] } =
      useContent();
  
    /* =======================================================
       TOTAL METRICS
    ======================================================= */
  
    const totalReach =
      content.reduce(
        (total, item) =>
          total +
          (Number(item.reach) || 0),
        0
      );
  
    const totalLikes =
      content.reduce(
        (total, item) =>
          total +
          (Number(item.likes) || 0),
        0
      );
  
    const totalComments =
      content.reduce(
        (total, item) =>
          total +
          (Number(item.comments) || 0),
        0
      );
  
    const totalShares =
      content.reduce(
        (total, item) =>
          total +
          (Number(item.shares) || 0),
        0
      );
  
    /* =======================================================
       BEST POST
    ======================================================= */
  
    const bestPost =
      content.length > 0
        ? [...content].sort(
            (a, b) =>
              getPerformanceScore(b) -
              getPerformanceScore(a)
          )[0]
        : null;
  
    const hasBestPost =
      Boolean(bestPost);
  
    /* =======================================================
       INTELLIGENCE
    ======================================================= */
  
    const bestDay =
      calculateBestDay(content);
  
    const bestTime =
      calculateBestTime(content);
  
    const reachSheet =
      calculateReachSheet(content);
  
    /* =======================================================
       GRAPH DATA
    ======================================================= */
  
    const latestContent =
      content.slice(-10);
  
    const maxReach = Math.max(
      ...latestContent.map(
        (item) =>
          Number(item.reach) || 0
      ),
      1
    );
  
    /* =======================================================
       METRIC CARDS
    ======================================================= */
  
    const dashboardMetrics = [
      {
        label: "Total Reach",
        value: formatNumber(
          totalReach
        ),
        change:
          content.length > 0
            ? `${content.length} content records`
            : "No data yet",
        icon: Eye,
        className: "purple",
      },
      {
        label: "Total Likes",
        value: formatNumber(
          totalLikes
        ),
        change:
          content.length > 0
            ? "Across all content"
            : "No data yet",
        icon: Heart,
        className: "pink",
      },
      {
        label: "Comments",
        value: formatNumber(
          totalComments
        ),
        change:
          content.length > 0
            ? "Across all content"
            : "No data yet",
        icon: MessageCircle,
        className: "blue",
      },
      {
        label: "Shares",
        value: formatNumber(
          totalShares
        ),
        change:
          content.length > 0
            ? "Across all content"
            : "No data yet",
        icon: Share2,
        className: "cyan",
      },
    ];
  
    return (
      <div className="dashboard-page page-section">
  
        {/* =================================================
            WELCOME
        ================================================= */}
  
        <section className="dashboard-welcome">
  
          <div className="welcome-content">
  
            <span className="eyebrow">
              PERFORMANCE COMMAND CENTER
            </span>
  
            <h2>
              Turn your Instagram data
              <span>
                {" "}
                into intelligence.
              </span>
            </h2>
  
            <p>
              Manually enter your Instagram
              numbers and discover what
              content works, when your
              audience responds, and what
              you should create next.
            </p>
  
          </div>
  
          <div className="dashboard-data-status">
  
            <div className="data-status-icon">
              <BarChart3 size={22} />
            </div>
  
            <div>
              <strong>
                {content.length}
              </strong>
  
              <span>
                content records
              </span>
            </div>
  
          </div>
  
        </section>
  
        {/* =================================================
            METRICS
        ================================================= */}
  
        <section className="metric-grid">
  
          {dashboardMetrics.map(
            (metric) => {
              const Icon =
                metric.icon;
  
              return (
                <article
                  className={`dashboard-metric ${metric.className}`}
                  key={metric.label}
                >
  
                  <div className="metric-top">
  
                    <span>
                      {metric.label}
                    </span>
  
                    <div className="metric-icon">
                      <Icon
                        size={17}
                      />
                    </div>
  
                  </div>
  
                  <strong>
                    {metric.value}
                  </strong>
  
                  <div className="metric-bottom">
  
                    <span>
                      {metric.change}
                    </span>
  
                  </div>
  
                </article>
              );
            }
          )}
  
        </section>
  
        {/* =================================================
            BEST POST
        ================================================= */}
  
        <section className="best-post-section">
  
          <article className="best-post-card">
  
            <div className="best-post-glow" />
  
            <div className="best-post-left">
  
              <div className="best-post-badge">
                <Trophy size={14} />
                TOP PERFORMING CONTENT
              </div>
  
              {hasBestPost ? (
                <>
                  <div className="best-post-title-row">
  
                    <div className="best-post-rank">
                      #1
                    </div>
  
                    <div>
  
                      <h3>
                        {getContentName(
                          bestPost
                        )}
                      </h3>
  
                      <p>
                        {bestPost.category ||
                          "Uncategorized"}
                        {" · "}
                        {bestPost.contentType ||
                          "Content"}
                      </p>
  
                    </div>
  
                  </div>
  
                  <div className="best-post-meta">
  
                    <div>
                      <CalendarDays
                        size={14}
                      />
  
                      <span>
                        {formatDate(
                          bestPost.date ||
                            bestPost.createdAt
                        )}
                      </span>
                    </div>
  
                    <div>
                      <Clock3
                        size={14}
                      />
  
                      <span>
                        {formatMinutes(
                          getPostingMinutes(
                            bestPost
                          )
                        )}
                      </span>
                    </div>
  
                  </div>
                </>
              ) : (
                <>
                  <h3 className="best-post-empty-title">
                    Your best post will
                    appear here.
                  </h3>
  
                  <p className="best-post-empty-text">
                    Add content with
                    performance data and
                    posting time to discover
                    your strongest post.
                  </p>
  
                  <Link
                    to="/add-content"
                    className="best-post-add-link"
                  >
                    Add your first content
                    <ArrowUpRight
                      size={14}
                    />
                  </Link>
                </>
              )}
  
            </div>
  
            {hasBestPost && (
              <div className="best-post-right">
  
                <div className="best-post-main-stat">
  
                  <span>
                    REACH
                  </span>
  
                  <strong>
                    {formatNumber(
                      bestPost.reach
                    )}
                  </strong>
  
                  <small>
                    strongest performance
                  </small>
  
                </div>
  
                <div className="best-post-stats">
  
                  <div className="best-post-stat">
                    <Heart size={15} />
  
                    <div>
                      <span>
                        LIKES
                      </span>
  
                      <strong>
                        {formatNumber(
                          bestPost.likes
                        )}
                      </strong>
                    </div>
                  </div>
  
                  <div className="best-post-stat">
                    <MessageCircle
                      size={15}
                    />
  
                    <div>
                      <span>
                        COMMENTS
                      </span>
  
                      <strong>
                        {formatNumber(
                          bestPost.comments
                        )}
                      </strong>
                    </div>
                  </div>
  
                  <div className="best-post-stat">
                    <Share2 size={15} />
  
                    <div>
                      <span>
                        SHARES
                      </span>
  
                      <strong>
                        {formatNumber(
                          bestPost.shares
                        )}
                      </strong>
                    </div>
                  </div>
  
                  <div className="best-post-stat">
                    <Users size={15} />
  
                    <div>
                      <span>
                        ENGAGEMENT
                      </span>
  
                      <strong>
                        {formatNumber(
                          getEngagement(
                            bestPost
                          )
                        )}
                      </strong>
                    </div>
                  </div>
  
                </div>
  
              </div>
            )}
  
          </article>
  
        </section>
  
        {/* =================================================
            BEST DAY + BEST TIME
        ================================================= */}
  
        <section className="posting-intelligence-grid">
  
          {/* BEST DAY */}
  
          <article className="posting-intelligence-card day-card">
  
            <div className="posting-card-top">
  
              <div className="posting-card-icon day">
                <CalendarDays
                  size={21}
                />
              </div>
  
              <div>
                <span>
                  BEST POSTING DAY
                </span>
  
                <small>
                  Audience activity
                </small>
              </div>
  
            </div>
  
            {bestDay.available ? (
              <>
                <div className="posting-main">
  
                  <h3>
                    {bestDay.bestDay}
                  </h3>
  
                  <div className="posting-status">
                    <span />
                    Highest average reach
                  </div>
  
                </div>
  
                <p>
                  Your content gets the
                  strongest average reach
                  on this day.
                </p>
  
                <div className="posting-card-stats">
  
                  <div>
                    <span>
                      AVG REACH
                    </span>
  
                    <strong>
                      {formatNumber(
                        bestDay.averageReach
                      )}
                    </strong>
                  </div>
  
                  <div>
                    <span>
                      ENGAGEMENT
                    </span>
  
                    <strong>
                      {bestDay.averageEngagement.toFixed(
                        1
                      )}
                      %
                    </strong>
                  </div>
  
                  <div>
                    <span>
                      POSTS
                    </span>
  
                    <strong>
                      {bestDay.posts}
                    </strong>
                  </div>
  
                </div>
              </>
            ) : (
              <div className="posting-card-empty">
  
                <strong>
                  Not enough data
                </strong>
  
                <p>
                  Add content with
                  published dates to
                  identify your strongest
                  day.
                </p>
  
              </div>
            )}
  
          </article>
  
          {/* BEST TIME */}
  
          <article className="posting-intelligence-card time-card">
  
            <div className="posting-card-top">
  
              <div className="posting-card-icon time">
                <Clock3 size={21} />
              </div>
  
              <div>
  
                <span>
                  BEST POSTING TIME
                </span>
  
                <small>
                  Peak performance window
                </small>
  
              </div>
  
            </div>
  
            {bestTime.available ? (
              <>
                <div className="posting-main">
  
                  <h3>
                    {bestTime.bestTime}
                  </h3>
  
                  <div className="posting-status time-status">
  
                    <span />
  
                    Highest average reach
  
                  </div>
  
                </div>
  
                <p>
                  Your strongest observed
                  posting hour based on
                  average reach.
                </p>
  
                <div className="posting-card-stats">
  
                  <div>
                    <span>
                      AVG REACH
                    </span>
  
                    <strong>
                      {formatNumber(
                        bestTime.averageReach
                      )}
                    </strong>
                  </div>
  
                  <div>
                    <span>
                      ENGAGEMENT
                    </span>
  
                    <strong>
                      {bestTime.averageEngagement.toFixed(
                        1
                      )}
                      %
                    </strong>
                  </div>
  
                  <div>
                    <span>
                      POSTS
                    </span>
  
                    <strong>
                      {bestTime.posts}
                    </strong>
                  </div>
  
                </div>
              </>
            ) : (
              <div className="posting-card-empty">
  
                <strong>
                  Not enough data
                </strong>
  
                <p>
                  Add posting times to
                  discover your strongest
                  publishing window.
                </p>
  
              </div>
            )}
  
          </article>
  
        </section>
  
        {/* =================================================
            REACH SHEET
        ================================================= */}
  
        <section className="reach-intelligence-section">
  
          <article className="dashboard-panel reach-sheet-panel">
  
            <div className="panel-header reach-sheet-header">
  
              <div>
  
                <span className="panel-eyebrow">
                  POSTING INTELLIGENCE
                </span>
  
                <h3>
                  Reach by day & time
                </h3>
  
                <p className="panel-description">
                  Compare your average
                  reach across different
                  posting days and hours.
                </p>
  
              </div>
  
              <div className="reach-sheet-header-icon">
                <BarChart3 size={19} />
              </div>
  
            </div>
  
            {reachSheet.length === 0 ? (
              <div className="reach-sheet-empty">
  
                <div className="chart-empty-icon">
                  <CalendarDays size={22} />
                </div>
  
                <h4>
                  Your reach sheet is
                  waiting.
                </h4>
  
                <p>
                  Add content with a
                  published date, posting
                  time and reach to build
                  this table.
                </p>
  
                <Link to="/add-content">
                  Add content
                  <ArrowUpRight size={14} />
                </Link>
  
              </div>
            ) : (
              <div className="reach-sheet-table-wrapper">
  
                <table className="reach-sheet-table">
  
                  <thead>
  
                    <tr>
                      <th>RANK</th>
                      <th>DAY</th>
                      <th>TIME</th>
                      <th>POSTS</th>
                      <th>AVG REACH</th>
                      <th>ENGAGEMENT</th>
                    </tr>
  
                  </thead>
  
                  <tbody>
  
                    {reachSheet
                      .slice(0, 10)
                      .map(
                        (row, index) => (
                          <tr
                            key={`${row.day}-${row.hour}`}
                            className={
                              index === 0
                                ? "top-row"
                                : ""
                            }
                          >
  
                            <td>
  
                              <span
                                className={`reach-rank ${
                                  index === 0
                                    ? "top"
                                    : ""
                                }`}
                              >
                                {index === 0
                                  ? "★"
                                  : `#${index + 1}`}
                              </span>
  
                            </td>
  
                            <td>
  
                              <strong>
                                {row.day}
                              </strong>
  
                            </td>
  
                            <td>
  
                              <span className="reach-time">
  
                                <Clock3
                                  size={13}
                                />
  
                                {formatMinutes(
                                  row.hour *
                                    60
                                )}
  
                              </span>
  
                            </td>
  
                            <td>
                              {row.posts}
                            </td>
  
                            <td>
  
                              <strong className="reach-primary">
                                {formatNumber(
                                  row.averageReach
                                )}
                              </strong>
  
                            </td>
  
                            <td>
  
                              <span className="reach-engagement">
                                {row.engagementRate.toFixed(
                                  1
                                )}
                                %
                              </span>
  
                            </td>
  
                          </tr>
                        )
                      )}
  
                  </tbody>
  
                </table>
  
              </div>
            )}
  
            {reachSheet.length > 0 && (
              <div className="reach-sheet-footer">
  
                <span>
                  Showing top{" "}
                  <strong>
                    {Math.min(
                      reachSheet.length,
                      10
                    )}
                  </strong>{" "}
                  combinations
                </span>
  
                <span>
                  Ranked by average reach
                </span>
  
              </div>
            )}
  
          </article>
  
        </section>
  
        {/* =================================================
            ANALYTICS
        ================================================= */}
  
        <section className="dashboard-grid">
  
          {/* REACH CHART */}
  
          <article className="dashboard-panel dashboard-panel-large">
  
            <div className="panel-header">
  
              <div>
  
                <span className="panel-eyebrow">
                  PERFORMANCE
                </span>
  
                <h3>
                  Reach over time
                </h3>
  
              </div>
  
              <span className="panel-period">
                Latest{" "}
                {Math.min(
                  content.length,
                  10
                )}
              </span>
  
            </div>
  
            {content.length === 0 ? (
              <div className="chart-empty">
  
                <div className="chart-empty-icon">
                  <BarChart3 size={22} />
                </div>
  
                <h4>
                  Your analytics are
                  waiting.
                </h4>
  
                <p>
                  Add your first
                  Instagram post to
                  start building your
                  performance history.
                </p>
  
                <Link to="/add-content">
  
                  Add your first
                  content
  
                  <ArrowUpRight
                    size={14}
                  />
  
                </Link>
  
              </div>
            ) : (
              <div className="dashboard-reach-preview">
  
                {/* GRAPH SUMMARY */}
  
                <div className="reach-chart-summary">
  
                  <div className="reach-total">
  
                    <span>
                      TOTAL REACH
                    </span>
  
                    <strong>
                      {formatNumber(
                        totalReach
                      )}
                    </strong>
  
                  </div>
  
                  <div className="chart-summary-badge">
  
                    <span />
  
                    Live dataset
  
                  </div>
  
                </div>
  
                {/* GRAPH */}
  
                <div className="reach-chart-area">
  
                  {/* BACKGROUND GRID */}
  
                  <div className="chart-grid-lines">
  
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
  
                  </div>
  
                  {/* BARS */}
  
                  <div className="reach-bars">
  
                    {latestContent.map(
                      (item, index) => {
  
                        const reach =
                          Number(
                            item.reach
                          ) || 0;
  
                        const height =
                          Math.max(
                            8,
                            (reach /
                              maxReach) *
                              100
                          );
  
                        const isHighest =
                          reach ===
                          maxReach;
  
                        return (
                          <div
                            className={`reach-bar-column ${
                              isHighest
                                ? "highest"
                                : ""
                            }`}
                            key={
                              item.id ||
                              index
                            }
                            title={`${getContentName(
                              item
                            )} — ${formatNumber(
                              reach
                            )} reach`}
                          >
  
                            {/* ONLY REAL REACH VALUE */}
  
                            <div className="bar-value">
                              {formatNumber(
                                reach
                              )}
                            </div>
  
                            {/* BAR */}
  
                            <div className="bar-track">
  
                              <span
                                style={{
                                  height: `${height}%`,
                                }}
                              />
  
                            </div>
  
                          </div>
                        );
                      }
                    )}
  
                  </div>
  
                </div>
  
                <p className="reach-preview-note">
                  Latest content performance
                </p>
  
              </div>
            )}
  
          </article>
  
          {/* CONTENT INTELLIGENCE */}
  
          <article className="dashboard-panel">
  
            <div className="panel-header">
  
              <div>
  
                <span className="panel-eyebrow">
                  CONTENT INTELLIGENCE
                </span>
  
                <h3>
                  What is working?
                </h3>
  
              </div>
  
              <BarChart3 size={17} />
  
            </div>
  
            {hasBestPost ? (
              <div className="content-insight">
  
                <div className="content-insight-icon">
                  <Trophy size={20} />
                </div>
  
                <span className="content-insight-label">
                  BEST CONTENT
                </span>
  
                <h4>
                  {getContentName(
                    bestPost
                  )}
                </h4>
  
                <p>
                  Your strongest content
                  based on reach and
                  engagement.
                </p>
  
                <div className="content-insight-score">
  
                  <div>
  
                    <span>
                      REACH
                    </span>
  
                    <strong>
                      {formatNumber(
                        bestPost.reach
                      )}
                    </strong>
  
                  </div>
  
                  <div>
  
                    <span>
                      ENGAGEMENT
                    </span>
  
                    <strong>
                      {formatNumber(
                        getEngagement(
                          bestPost
                        )
                      )}
                    </strong>
  
                  </div>
  
                </div>
  
                <Link
                  to="/content"
                  className="content-insight-link"
                >
  
                  View content library
  
                  <ArrowUpRight
                    size={14}
                  />
  
                </Link>
  
              </div>
            ) : (
              <div className="insight-empty">
  
                <div className="insight-icon">
                  <Users size={20} />
                </div>
  
                <h4>
                  Not enough data yet
                </h4>
  
                <p>
                  Add content records
                  to unlock performance
                  intelligence.
                </p>
  
                <Link to="/add-content">
  
                  Add content
  
                  <ArrowUpRight
                    size={14}
                  />
  
                </Link>
  
              </div>
            )}
  
          </article>
  
        </section>
  
      </div>
    );
  }
  
  export default Dashboard;
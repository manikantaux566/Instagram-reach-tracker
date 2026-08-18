import {
    ArrowUpRight,
    BarChart3,
    Eye,
    Heart,
    MessageCircle,
    Save,
    Share2,
    Users,
  } from "lucide-react";
  
  import { Link } from "react-router-dom";
  
  import { useAnalytics } from "../../hooks/useAnalytics";
  
  import "./Dashboard.css";
  
  function formatNumber(value = 0) {
    return new Intl.NumberFormat("en-IN").format(
      Math.round(Number(value) || 0)
    );
  }
  
  function formatCompact(value = 0) {
    const number = Number(value) || 0;
  
    if (number >= 1000000) {
      return `${(number / 1000000).toFixed(1)}M`;
    }
  
    if (number >= 1000) {
      return `${(number / 1000).toFixed(1)}K`;
    }
  
    return formatNumber(number);
  }
  
  function formatPercentage(value = 0) {
    return `${Number(value || 0).toFixed(1)}%`;
  }
  
  const metricConfig = [
    {
      key: "totalReach",
      label: "Total Reach",
      icon: Eye,
      formatter: formatCompact,
    },
    {
      key: "totalImpressions",
      label: "Impressions",
      icon: BarChart3,
      formatter: formatCompact,
    },
    {
      key: "totalLikes",
      label: "Likes",
      icon: Heart,
      formatter: formatCompact,
    },
    {
      key: "totalComments",
      label: "Comments",
      icon: MessageCircle,
      formatter: formatCompact,
    },
    {
      key: "totalShares",
      label: "Shares",
      icon: Share2,
      formatter: formatCompact,
    },
    {
      key: "totalSaves",
      label: "Saves",
      icon: Save,
      formatter: formatCompact,
    },
    {
      key: "averageReach",
      label: "Average Reach",
      icon: Eye,
      formatter: formatCompact,
    },
    {
      key: "averageEngagementRate",
      label: "Avg. Engagement",
      icon: Users,
      formatter: formatPercentage,
    },
  ];
  
  function Dashboard() {
    const {
      content,
      metrics,
    } = useAnalytics();
  
    const hasData = content.length > 0;
  
    return (
      <div className="dashboard-page page-section">
        <section className="dashboard-welcome">
          <div>
            <span className="eyebrow">
              PERFORMANCE COMMAND CENTER
            </span>
  
            <h2>
              Turn your Instagram data
              <span> into intelligence.</span>
            </h2>
  
            <p>
              Manually enter your Instagram numbers and
              discover what content works, when your
              audience responds, and what you should
              create next.
            </p>
          </div>
  
          <div className="dashboard-data-status">
            <div className="data-status-icon">
              <BarChart3 size={22} />
            </div>
  
            <div>
              <strong>{content.length}</strong>
              <span>
                {content.length === 1
                  ? "content record"
                  : "content records"}
              </span>
            </div>
          </div>
        </section>
  
        <section className="metric-grid">
          {metricConfig.map(
            ({
              key,
              label,
              icon: Icon,
              formatter,
            }) => {
              const value = metrics[key];
  
              return (
                <article
                  className="dashboard-metric"
                  key={key}
                >
                  <div className="metric-top">
                    <span>{label}</span>
  
                    <div className="metric-icon">
                      <Icon
                        size={16}
                        strokeWidth={1.8}
                      />
                    </div>
                  </div>
  
                  <strong>
                    {formatter(value)}
                  </strong>
  
                  <div className="metric-bottom">
                    <span>
                      {hasData
                        ? "Calculated from your data"
                        : "No data yet"}
                    </span>
                  </div>
                </article>
              );
            }
          )}
        </section>
  
        <section className="dashboard-secondary-stats">
          <div>
            <span>POSTS</span>
            <strong>
              {metrics.totalPosts}
            </strong>
          </div>
  
          <div>
            <span>REELS</span>
            <strong>
              {metrics.totalReels}
            </strong>
          </div>
  
          <div>
            <span>FOLLOWERS GAINED</span>
            <strong>
              {formatCompact(
                metrics.totalFollowersGained
              )}
            </strong>
          </div>
  
          <div>
            <span>DATA RECORDS</span>
            <strong>
              {content.length}
            </strong>
          </div>
        </section>
  
        <section className="dashboard-grid">
          <article className="dashboard-panel dashboard-panel-large">
            <div className="panel-header">
              <div>
                <span className="panel-eyebrow">
                  PERFORMANCE
                </span>
  
                <h3>Reach over time</h3>
              </div>
  
              <span className="panel-period">
                All time
              </span>
            </div>
  
            {!hasData ? (
              <div className="chart-empty">
                <div className="chart-empty-icon">
                  <BarChart3 size={22} />
                </div>
  
                <h4>
                  Your analytics are waiting.
                </h4>
  
                <p>
                  Add your first Instagram post to
                  start building your performance
                  history.
                </p>
  
                <Link to="/add-content">
                  Add your first content
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="chart-empty">
                <div className="chart-empty-icon">
                  <BarChart3 size={22} />
                </div>
  
                <h4>
                  {formatCompact(
                    metrics.totalReach
                  )}{" "}
                  total reach
                </h4>
  
                <p>
                  You currently have{" "}
                  <strong>
                    {content.length}
                  </strong>{" "}
                  records in your local analytics
                  database.
                </p>
  
                <Link to="/content">
                  View content performance
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            )}
          </article>
  
          <article className="dashboard-panel">
            <div className="panel-header">
              <div>
                <span className="panel-eyebrow">
                  INSIGHT ENGINE
                </span>
  
                <h3>Smart insights</h3>
              </div>
            </div>
  
            <div className="insight-empty">
              <div className="insight-icon">
                <Users size={20} />
              </div>
  
              {content.length < 5 ? (
                <>
                  <h4>
                    More data needed
                  </h4>
  
                  <p>
                    Add at least 5 pieces of content
                    before the intelligence engine
                    starts identifying meaningful
                    patterns.
                  </p>
  
                  <Link to="/add-content">
                    Add content
                    <ArrowUpRight size={14} />
                  </Link>
                </>
              ) : (
                <>
                  <h4>
                    Your dataset is ready.
                  </h4>
  
                  <p>
                    You have enough records to start
                    identifying posting patterns,
                    content winners, and performance
                    outliers.
                  </p>
  
                  <Link to="/insights">
                    Explore insights
                    <ArrowUpRight size={14} />
                  </Link>
                </>
              )}
            </div>
          </article>
        </section>
  
        {hasData && (
          <section className="dashboard-panel dashboard-best-content">
            <div className="panel-header">
              <div>
                <span className="panel-eyebrow">
                  TOP PERFORMANCE
                </span>
  
                <h3>Current best content</h3>
              </div>
            </div>
  
            <div className="best-content-grid">
              <div className="best-content-item">
                <span>Highest Reach</span>
  
                <strong>
                  {metrics.bestReach?.caption ||
                    "Untitled content"}
                </strong>
  
                <small>
                  {formatCompact(
                    metrics.bestReach?.reach
                  )}{" "}
                  reach
                </small>
              </div>
  
              <div className="best-content-item">
                <span>
                  Highest Engagement
                </span>
  
                <strong>
                  {metrics.bestEngagement
                    ?.caption ||
                    "Untitled content"}
                </strong>
  
                <small>
                  {formatPercentage(
                    metrics.bestEngagement
                      ?.engagementRate
                  )}{" "}
                  engagement
                </small>
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }
  
  export default Dashboard;
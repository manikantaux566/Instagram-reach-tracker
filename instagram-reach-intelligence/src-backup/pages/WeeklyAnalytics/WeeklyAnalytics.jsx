import { CalendarDays } from "lucide-react";

function WeeklyAnalytics() {
  return (
    <section className="page-section">
      <div className="page-intro">
        <span className="eyebrow">WEEKLY PERFORMANCE</span>
        <h2>Weekly Analytics</h2>
        <p>
          Understand what changed compared with previous weeks.
        </p>
      </div>

      <div className="phase-placeholder">
        <div className="placeholder-icon">
          <CalendarDays size={20} />
        </div>

        <h3>Weekly intelligence is coming next</h3>

        <p>
          Weekly reach, engagement, follower growth, best content,
          worst content, and actionable recommendations will be
          calculated from your stored data.
        </p>
      </div>
    </section>
  );
}

export default WeeklyAnalytics;
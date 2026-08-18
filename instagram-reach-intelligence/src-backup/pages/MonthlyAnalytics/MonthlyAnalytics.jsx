import { CalendarDays } from "lucide-react";

function MonthlyAnalytics() {
  return (
    <section className="page-section">
      <div className="page-intro">
        <span className="eyebrow">MONTHLY PERFORMANCE</span>
        <h2>Monthly Analytics</h2>
        <p>
          Track your long-term Instagram performance and growth.
        </p>
      </div>

      <div className="phase-placeholder">
        <div className="placeholder-icon">
          <CalendarDays size={20} />
        </div>

        <h3>Monthly analytics is coming next</h3>

        <p>
          Monthly comparisons, trends, best-performing categories,
          posting times, and growth analysis will be powered by the
          analytics engine.
        </p>
      </div>
    </section>
  );
}

export default MonthlyAnalytics;
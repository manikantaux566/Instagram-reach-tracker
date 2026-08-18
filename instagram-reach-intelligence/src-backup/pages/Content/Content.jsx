import { BarChart3 } from "lucide-react";
import { useContent } from "../../context/ContentContext";

function Content() {
  const { content } = useContent();

  return (
    <section className="page-section">
      <div className="page-intro">
        <span className="eyebrow">CONTENT LIBRARY</span>
        <h2>Your Content</h2>
        <p>
          Review, compare, filter, and analyze your Instagram content.
        </p>
      </div>

      <div className="phase-placeholder">
        <div className="placeholder-icon">
          <BarChart3 size={20} />
        </div>

        <h3>
          {content.length === 0
            ? "No content recorded yet"
            : `${content.length} content records`}
        </h3>

        <p>
          The full content table, filters, sorting, performance
          scoring, and detailed content analysis will be built
          in the next phases.
        </p>
      </div>
    </section>
  );
}

export default Content;
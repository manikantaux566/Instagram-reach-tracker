import { Lightbulb } from "lucide-react";
import { useContent } from "../../context/ContentContext";

function Insights() {
  const { content } = useContent();

  return (
    <section className="page-section">
      <div className="page-intro">
        <span className="eyebrow">INTELLIGENCE ENGINE</span>
        <h2>Insights</h2>
        <p>
          Turn your historical Instagram data into patterns and
          actionable recommendations.
        </p>
      </div>

      <div className="phase-placeholder">
        <div className="placeholder-icon">
          <Lightbulb size={20} />
        </div>

        <h3>
          {content.length < 5
            ? "Build your data history first"
            : "Insight engine ready"}
        </h3>

        <p>
          We will analyze posting times, content types, categories,
          engagement, outliers, trends, and performance changes
          using your actual data — without any AI or Instagram API.
        </p>
      </div>
    </section>
  );
}

export default Insights;
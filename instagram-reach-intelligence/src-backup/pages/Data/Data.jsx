import {
    Database,
    Download,
    Upload,
  } from "lucide-react";
  
  import { useContent } from "../../context/ContentContext";
  
  function Data() {
    const { content } = useContent();
  
    const exportData = () => {
      const blob = new Blob(
        [JSON.stringify(content, null, 2)],
        {
          type: "application/json",
        }
      );
  
      const url = URL.createObjectURL(blob);
  
      const link = document.createElement("a");
  
      link.href = url;
      link.download = "instagram-reach-intelligence.json";
  
      document.body.appendChild(link);
      link.click();
      link.remove();
  
      URL.revokeObjectURL(url);
    };
  
    return (
      <section className="page-section">
        <div className="page-intro">
          <span className="eyebrow">DATA MANAGEMENT</span>
          <h2>Your Data</h2>
          <p>
            Manage the local analytics data stored in your browser.
          </p>
        </div>
  
        <div className="dashboard-grid">
          <div className="phase-placeholder">
            <div className="placeholder-icon">
              <Database size={20} />
            </div>
  
            <h3>{content.length} records stored</h3>
  
            <p>
              Your Instagram analytics will remain locally stored.
              No Instagram API or external account connection is used.
            </p>
          </div>
  
          <div className="phase-placeholder">
            <div className="placeholder-icon">
              <Download size={20} />
            </div>
  
            <h3>Export your data</h3>
  
            <p>
              Download your current analytics as a JSON backup.
            </p>
  
            <button
              type="button"
              onClick={exportData}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
                marginTop: "20px",
                padding: "10px 14px",
                borderRadius: "8px",
                color: "#fff",
                background: "var(--accent-strong)",
                fontSize: "11px",
                fontWeight: 600,
              }}
            >
              <Download size={14} />
              Export JSON
            </button>
          </div>
        </div>
  
        <div
          className="phase-placeholder"
          style={{ marginTop: "20px" }}
        >
          <div className="placeholder-icon">
            <Upload size={20} />
          </div>
  
          <h3>Import data</h3>
  
          <p>
            JSON and CSV importing will be added together with the
            complete data-management system.
          </p>
        </div>
      </section>
    );
  }
  
  export default Data;
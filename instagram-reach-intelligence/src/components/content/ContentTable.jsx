import {
    Heart,
    MessageCircle,
    Share2,
    Trash2,
  } from "lucide-react";
  
  function formatNumber(value = 0) {
    return new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(Number(value) || 0);
  }
  
  function engagementRate(item) {
    const reach = Number(item.reach) || 0;
  
    if (!reach) return 0;
  
    const engagement =
      (Number(item.likes) || 0) +
      (Number(item.comments) || 0) +
      (Number(item.shares) || 0) +
      (Number(item.saves) || 0);
  
    return (engagement / reach) * 100;
  }
  
  function ContentTable({ content = [], onDelete }) {
    if (!content.length) {
      return null;
    }
  
    const getContentLetter = (type) => {
      const normalized = String(type || "").toLowerCase();
  
      if (normalized === "reel") return "R";
      if (normalized === "carousel") return "C";
      if (normalized === "story") return "S";
  
      return "P";
    };
  
    return (
      <div className="content-table-wrapper">
        <table className="content-table">
          <thead>
            <tr>
              <th>CONTENT</th>
              <th>DATE</th>
              <th>TYPE</th>
              <th>REACH</th>
              <th>ENGAGEMENT</th>
              <th>LIKES</th>
              <th>COMMENTS</th>
              <th>SHARES</th>
              <th>ACTION</th>
            </tr>
          </thead>
  
          <tbody>
            {content.map((item) => {
              const engagement = engagementRate(item);
  
              return (
                <tr key={item.id}>
                  <td>
                    <div className="content-name-cell">
                      <div className="content-thumb">
                        {getContentLetter(item.contentType)}
                      </div>
  
                      <div className="content-name-info">
                        <strong>
                          {item.caption || "Untitled content"}
                        </strong>
  
                        <span>
                          {item.category || "Uncategorized"}
                        </span>
                      </div>
                    </div>
                  </td>
  
                  <td>
                    <span className="content-date">
                      {item.date
                        ? new Date(item.date).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )
                        : "—"}
                    </span>
                  </td>
  
                  <td>
                    <span className="content-type">
                      {item.contentType || "Unknown"}
                    </span>
                  </td>
  
                  <td>
                    <strong className="reach-value">
                      {formatNumber(item.reach)}
                    </strong>
                  </td>
  
                  <td>
                    <span
                      className={`engagement-value ${
                        engagement >= 8
                          ? "high"
                          : engagement >= 4
                          ? "medium"
                          : "low"
                      }`}
                    >
                      {engagement.toFixed(2)}%
                    </span>
                  </td>
  
                  <td>
                    <span className="table-stat likes-stat">
                      <Heart size={13} />
                      {formatNumber(item.likes)}
                    </span>
                  </td>
  
                  <td>
                    <span className="table-stat comments-stat">
                      <MessageCircle size={13} />
                      {formatNumber(item.comments)}
                    </span>
                  </td>
  
                  <td>
                    <span className="table-stat shares-stat">
                      <Share2 size={13} />
                      {formatNumber(item.shares)}
                    </span>
                  </td>
  
                  <td>
                    <button
                      type="button"
                      className="delete-content-button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Delete ${
                        item.caption || "content"
                      }`}
                      title="Delete record"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }
  
  export default ContentTable;
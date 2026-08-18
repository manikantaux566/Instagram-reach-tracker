import { Moon, Sun } from "lucide-react";
import { useLocation } from "react-router-dom";

import { useTheme } from "../../context/ThemeContext";

import "./Header.css";

const pageTitles = {
  "/dashboard": {
    title: "Dashboard",
    description: "Your Instagram performance command center.",
  },
  "/content": {
    title: "Content",
    description: "Explore and compare everything you've published.",
  },
  "/add-content": {
    title: "Add Content",
    description: "Manually record your Instagram performance.",
  },
  "/insights": {
    title: "Insights",
    description: "Discover patterns hidden in your performance data.",
  },
  "/weekly": {
    title: "Weekly Analytics",
    description: "Understand what changed this week.",
  },
  "/monthly": {
    title: "Monthly Analytics",
    description: "Review your long-term Instagram performance.",
  },
  "/data": {
    title: "Data",
    description: "Manage, import, export, and protect your analytics.",
  },
};

function Header() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const currentPage =
    pageTitles[location.pathname] || pageTitles["/dashboard"];

  return (
    <header className="app-header">
      <div className="header-page-info">
        <span className="header-eyebrow">INSTAGRAM INTELLIGENCE</span>

        <div className="header-title-row">
          <h1>{currentPage.title}</h1>
          <span className="header-separator">/</span>
          <p>{currentPage.description}</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${
            theme === "dark" ? "light" : "dark"
          } mode`}
          title={`Switch to ${
            theme === "dark" ? "light" : "dark"
          } mode`}
        >
          {theme === "dark" ? (
            <Sun size={17} strokeWidth={1.8} />
          ) : (
            <Moon size={17} strokeWidth={1.8} />
          )}
        </button>

        <div className="header-avatar" aria-label="User">
          M
        </div>
      </div>
    </header>
  );
}

export default Header;
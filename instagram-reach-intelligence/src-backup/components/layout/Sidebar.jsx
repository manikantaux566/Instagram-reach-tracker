import {
    BarChart3,
    CalendarDays,
    Database,
    FilePlus2,
    Gauge,
    Lightbulb,
    Moon,
    Sun,
    Upload,
    X,
  } from "lucide-react";
  
  import { NavLink } from "react-router-dom";
  
  import { useTheme } from "../../context/ThemeContext";
  
  import "./Sidebar.css";
  
  const navigation = [
    {
      label: "Overview",
      items: [
        {
          label: "Dashboard",
          path: "/dashboard",
          icon: Gauge,
        },
        {
          label: "Content",
          path: "/content",
          icon: BarChart3,
        },
      ],
    },
    {
      label: "Analyze",
      items: [
        {
          label: "Add Content",
          path: "/add-content",
          icon: FilePlus2,
        },
        {
          label: "Insights",
          path: "/insights",
          icon: Lightbulb,
        },
        {
          label: "Weekly",
          path: "/weekly",
          icon: CalendarDays,
        },
        {
          label: "Monthly",
          path: "/monthly",
          icon: CalendarDays,
        },
      ],
    },
    {
      label: "Manage",
      items: [
        {
          label: "Data",
          path: "/data",
          icon: Database,
        },
      ],
    },
  ];
  
  function Sidebar({ mobileOpen = false, onClose }) {
    const { theme, toggleTheme } = useTheme();
  
    return (
      <>
        {mobileOpen && (
          <button
            className="sidebar-overlay"
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
          />
        )}
  
        <aside
          className={`app-sidebar ${
            mobileOpen ? "sidebar-mobile-open" : ""
          }`}
        >
          <div className="sidebar-brand">
            <div className="brand-mark">
              <span />
              <span />
              <span />
            </div>
  
            <div className="brand-copy">
              <strong>Reach</strong>
              <span>Intelligence</span>
            </div>
  
            {onClose && (
              <button
                type="button"
                className="sidebar-close"
                onClick={onClose}
                aria-label="Close navigation"
              >
                <X size={18} />
              </button>
            )}
          </div>
  
          <div className="sidebar-content">
            {navigation.map((section) => (
              <div
                className="nav-section"
                key={section.label}
              >
                <span className="nav-section-label">
                  {section.label}
                </span>
  
                <nav>
                  {section.items.map((item) => {
                    const Icon = item.icon;
  
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `nav-item ${
                            isActive ? "active" : ""
                          }`
                        }
                      >
                        <Icon
                          size={17}
                          strokeWidth={1.8}
                        />
  
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>
  
          <div className="sidebar-footer">
            <div className="sidebar-storage">
              <div className="storage-header">
                <span>LOCAL DATA</span>
                <Database size={13} />
              </div>
  
              <div className="storage-status">
                <span className="status-dot" />
                <span>Stored on this device</span>
              </div>
  
              <p>
                No Instagram API. Your data stays
                in your browser.
              </p>
            </div>
  
            <button
              type="button"
              className="sidebar-theme"
              onClick={toggleTheme}
            >
              {theme === "dark" ? (
                <Sun size={16} />
              ) : (
                <Moon size={16} />
              )}
  
              <span>
                {theme === "dark"
                  ? "Light mode"
                  : "Dark mode"}
              </span>
            </button>
          </div>
        </aside>
      </>
    );
  }
  
  export default Sidebar;
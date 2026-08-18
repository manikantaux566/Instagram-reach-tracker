import {
    BarChart3,
    CalendarDays,
    Database,
    FilePlus2,
    Gauge,
    Lightbulb,
    Menu,
    Moon,
    Settings,
    Sun,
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
          label: "Weekly Analytics",
          path: "/weekly",
          icon: CalendarDays,
        },
        {
          label: "Monthly Analytics",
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
        {
          label: "Settings",
          path: "/data",
          icon: Settings,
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
            type="button"
            className="sidebar-overlay"
            onClick={onClose}
            aria-label="Close navigation"
          />
        )}
  
        <aside
          className={`app-sidebar ${
            mobileOpen ? "sidebar-mobile-open" : ""
          }`}
        >
          {/* Brand */}
          <div className="sidebar-brand">
            <NavLink
              to="/dashboard"
              className="sidebar-brand-link"
              onClick={onClose}
            >
              <div className="brand-mark" aria-hidden="true">
                <span className="brand-bar brand-bar-one" />
                <span className="brand-bar brand-bar-two" />
                <span className="brand-bar brand-bar-three" />
              </div>
  
              <div className="brand-copy">
                <strong>Reach</strong>
                <span>Intelligence</span>
              </div>
            </NavLink>
  
            <button
              type="button"
              className="sidebar-close"
              onClick={onClose}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          </div>
  
          {/* Navigation */}
          <div className="sidebar-scroll">
            <div className="sidebar-navigation">
              {navigation.map((section) => (
                <section
                  className="nav-section"
                  key={section.label}
                >
                  <span className="nav-section-label">
                    {section.label}
                  </span>
  
                  <nav className="nav-list">
                    {section.items.map((item) => {
                      const Icon = item.icon;
  
                      return (
                        <NavLink
                          key={item.label}
                          to={item.path}
                          onClick={onClose}
                          className={({ isActive }) =>
                            `nav-item ${
                              isActive ? "active" : ""
                            }`
                          }
                        >
                          <span className="nav-icon">
                            <Icon
                              size={17}
                              strokeWidth={1.8}
                            />
                          </span>
  
                          <span className="nav-label">
                            {item.label}
                          </span>
                        </NavLink>
                      );
                    })}
                  </nav>
                </section>
              ))}
            </div>
          </div>
  
          {/* Bottom area */}
          <div className="sidebar-bottom">
            <div className="local-data-card">
              <div className="local-data-top">
                <span className="local-data-label">
                  LOCAL ANALYTICS
                </span>
  
                <span className="local-data-dot" />
              </div>
  
              <p>
                Your data stays in this browser. No
                Instagram API connection.
              </p>
            </div>
  
            <button
              type="button"
              className="sidebar-theme-button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
            >
              <span className="theme-button-icon">
                {theme === "dark" ? (
                  <Sun size={16} strokeWidth={1.8} />
                ) : (
                  <Moon size={16} strokeWidth={1.8} />
                )}
              </span>
  
              <span>
                {theme === "dark"
                  ? "Light appearance"
                  : "Dark appearance"}
              </span>
            </button>
          </div>
        </aside>
      </>
    );
  }
  
  export default Sidebar;
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";

import "./AppLayout.css";

function AppLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] =
    useState(false);

  useEffect(() => {
    const handleOpenSidebar = () => {
      setMobileSidebarOpen(true);
    };

    window.addEventListener(
      "iri:open-sidebar",
      handleOpenSidebar
    );

    return () => {
      window.removeEventListener(
        "iri:open-sidebar",
        handleOpenSidebar
      );
    };
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (
        event.key === "Escape" &&
        mobileSidebarOpen
      ) {
        setMobileSidebarOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [mobileSidebarOpen]);

  useEffect(() => {
    document.body.style.overflow =
      mobileSidebarOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileSidebarOpen]);

  return (
    <div className="app-shell">
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      <div className="app-main">
        <Header />

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
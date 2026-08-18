import {
    ChevronDown,
    Moon,
    Pencil,
    Plus,
    Sun,
    X,
  } from "lucide-react";
  import { useState } from "react";
  import { useLocation } from "react-router-dom";
  
  import { useTheme } from "../../context/ThemeContext";
  import { useAccounts } from "../../context/AccountContext";
  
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
  
    const {
      accounts,
      activeAccount,
      addAccount,
      updateAccount,
      switchAccount,
    } = useAccounts();
  
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  
    const [showAccountModal, setShowAccountModal] = useState(false);
  
    const [editingAccount, setEditingAccount] = useState(null);
  
    const [username, setUsername] = useState("");
  
    const currentPage =
      pageTitles[location.pathname] || pageTitles["/dashboard"];
  
    const openAddAccount = () => {
      setEditingAccount(null);
      setUsername("");
      setShowAccountModal(true);
      setAccountMenuOpen(false);
    };
  
    const openEditAccount = (account) => {
      setEditingAccount(account);
      setUsername(account.username);
      setShowAccountModal(true);
      setAccountMenuOpen(false);
    };
  
    const closeAccountModal = () => {
      setShowAccountModal(false);
      setEditingAccount(null);
      setUsername("");
    };
  
    const handleAccountSubmit = (event) => {
      event.preventDefault();
  
      const cleanUsername = username
        .trim()
        .replace(/^@+/, "");
  
      if (!cleanUsername) {
        return;
      }
  
      const duplicate = accounts.some(
        (account) =>
          account.id !== editingAccount?.id &&
          account.username.toLowerCase() ===
            cleanUsername.toLowerCase()
      );
  
      if (duplicate) {
        alert("This Instagram account is already added.");
        return;
      }
  
      if (editingAccount) {
        updateAccount(editingAccount.id, {
          username: cleanUsername,
          displayName: cleanUsername,
        });
      } else {
        addAccount({
          username: cleanUsername,
          displayName: cleanUsername,
        });
      }
  
      closeAccountModal();
    };
  
    return (
      <>
        <header className="app-header">
          <div className="header-page-info">
            <span className="header-eyebrow">
              INSTAGRAM INTELLIGENCE
            </span>
  
            <div className="header-title-row">
              <h1>{currentPage.title}</h1>
  
              <span className="header-separator">/</span>
  
              <p>{currentPage.description}</p>
            </div>
          </div>
  
          <div className="header-actions">
            {/* ACCOUNT SWITCHER */}
            <div className="header-account">
              <button
                type="button"
                className="account-selector"
                onClick={() =>
                  setAccountMenuOpen((current) => !current)
                }
              >
                <span className="account-avatar">
                  {activeAccount?.username
                    ?.charAt(0)
                    .toUpperCase() || "M"}
                </span>
  
                <span className="account-name">
                  {activeAccount
                    ? `@${activeAccount.username}`
                    : "Select account"}
                </span>
  
                <ChevronDown
                  size={14}
                  className={
                    accountMenuOpen
                      ? "account-chevron open"
                      : "account-chevron"
                  }
                />
              </button>
  
              {accountMenuOpen && (
                <div className="account-menu">
                  <div className="account-menu-header">
                    <span>ACCOUNTS</span>
                    <strong>{accounts.length}</strong>
                  </div>
  
                  <div className="account-list">
                    {accounts.length === 0 ? (
                      <div className="no-accounts">
                        <p>No Instagram accounts added.</p>
                      </div>
                    ) : (
                      accounts.map((account) => (
                        <div
                          key={account.id}
                          className={`account-option ${
                            account.id === activeAccount?.id
                              ? "selected"
                              : ""
                          }`}
                        >
                          <button
                            type="button"
                            className="account-option-main"
                            onClick={() => {
                              switchAccount(account.id);
                              setAccountMenuOpen(false);
                            }}
                          >
                            <span className="account-option-avatar">
                              {account.username
                                .charAt(0)
                                .toUpperCase()}
                            </span>
  
                            <span className="account-option-info">
                              <strong>
                                @{account.username}
                              </strong>
  
                              <small>
                                {account.displayName}
                              </small>
                            </span>
  
                            {account.id === activeAccount?.id && (
                              <span className="account-active-dot" />
                            )}
                          </button>
  
                          <button
                            type="button"
                            className="account-edit-button"
                            title={`Edit @${account.username}`}
                            aria-label={`Edit @${account.username}`}
                            onClick={(event) => {
                              event.stopPropagation();
                              openEditAccount(account);
                            }}
                          >
                            <Pencil
                              size={13}
                              strokeWidth={2}
                            />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
  
                  <div className="account-menu-divider" />
  
                  <button
                    type="button"
                    className="add-account-option"
                    onClick={openAddAccount}
                  >
                    <Plus size={15} />
                    Add Instagram account
                  </button>
                </div>
              )}
            </div>
  
            {/* DARK MODE */}
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                theme === "dark"
                  ? "Light mode"
                  : "Dark mode"
              }
            >
              {theme === "dark" ? (
                <Sun
                  size={17}
                  strokeWidth={1.8}
                />
              ) : (
                <Moon
                  size={17}
                  strokeWidth={1.8}
                />
              )}
            </button>
  
            {/* PROFILE */}
            <div
              className="header-avatar"
              title={
                activeAccount
                  ? `@${activeAccount.username}`
                  : "Profile"
              }
            >
              {activeAccount?.username
                ?.charAt(0)
                .toUpperCase() || "M"}
            </div>
          </div>
        </header>
  
        {/* ACCOUNT MODAL */}
        {showAccountModal && (
          <div
            className="account-modal-backdrop"
            onMouseDown={closeAccountModal}
          >
            <div
              className="account-modal"
              onMouseDown={(event) =>
                event.stopPropagation()
              }
            >
              <div className="account-modal-header">
                <div>
                  <span>ACCOUNT MANAGEMENT</span>
  
                  <h2>
                    {editingAccount
                      ? "Edit Instagram Account"
                      : "Add Instagram Account"}
                  </h2>
                </div>
  
                <button
                  type="button"
                  onClick={closeAccountModal}
                  className="account-modal-close"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>
  
              <p className="account-modal-description">
                {editingAccount
                  ? "Update the username used to identify this analytics account."
                  : "Add an account name to keep its analytics completely separate from your other accounts."}
              </p>
  
              <form onSubmit={handleAccountSubmit}>
                <label htmlFor="instagram-username">
                  Instagram username
                </label>
  
                <div className="username-input">
                  <span>@</span>
  
                  <input
                    id="instagram-username"
                    type="text"
                    value={username}
                    onChange={(event) =>
                      setUsername(event.target.value)
                    }
                    placeholder="yourusername"
                    autoFocus
                  />
                </div>
  
                <small>
                  No Instagram login or API connection is
                  required.
                </small>
  
                <button
                  type="submit"
                  className="create-account-button"
                  disabled={!username.trim()}
                >
                  {editingAccount ? (
                    <>
                      <Pencil size={15} />
                      Save Changes
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      Add Account
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </>
    );
  }
  
  export default Header;
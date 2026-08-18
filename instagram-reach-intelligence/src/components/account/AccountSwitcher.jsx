import {
    ChevronDown,
    Plus,
    Check,
  } from "lucide-react";
  import { useState } from "react";
  import { Link } from "react-router-dom";
  
  import { useAccounts } from "../../context/AccountContext";
  
  import "./AccountSwitcher.css";
  
  function AccountSwitcher() {
    const {
      accounts,
      activeAccount,
      switchAccount,
    } = useAccounts();
  
    const [open, setOpen] = useState(false);
  
    if (!activeAccount) {
      return (
        <Link
          to="/accounts"
          className="account-switcher-create"
        >
          <Plus size={15} />
          <span>Add account</span>
        </Link>
      );
    }
  
    return (
      <div className="account-switcher">
        <button
          type="button"
          className="account-switcher-trigger"
          onClick={() => setOpen((value) => !value)}
        >
          <div
            className="account-avatar"
            style={{
              background:
                activeAccount.accent ||
                "var(--accent-strong)",
            }}
          >
            {activeAccount.avatar ? (
              <img
                src={activeAccount.avatar}
                alt=""
              />
            ) : (
              activeAccount.displayName
                ?.charAt(0)
                .toUpperCase() || "M"
            )}
          </div>
  
          <div className="account-switcher-info">
            <strong>
              {activeAccount.username ||
                activeAccount.displayName}
            </strong>
  
            <span>
              {activeAccount.followers
                ? `${Number(
                    activeAccount.followers
                  ).toLocaleString()} followers`
                : "No follower data"}
            </span>
          </div>
  
          <ChevronDown
            size={15}
            className={
              open ? "account-chevron open" : ""
            }
          />
        </button>
  
        {open && (
          <>
            <button
              type="button"
              className="account-dropdown-backdrop"
              aria-label="Close account menu"
              onClick={() => setOpen(false)}
            />
  
            <div className="account-dropdown">
              <div className="account-dropdown-header">
                <span>TRACKED ACCOUNTS</span>
                <small>
                  {accounts.length}{" "}
                  {accounts.length === 1
                    ? "account"
                    : "accounts"}
                </small>
              </div>
  
              <div className="account-list">
                {accounts.map((account) => (
                  <button
                    type="button"
                    className={`account-option ${
                      account.id ===
                      activeAccount.id
                        ? "selected"
                        : ""
                    }`}
                    key={account.id}
                    onClick={() => {
                      switchAccount(account.id);
                      setOpen(false);
                    }}
                  >
                    <div
                      className="account-avatar small"
                      style={{
                        background:
                          account.accent ||
                          "var(--accent-strong)",
                      }}
                    >
                      {account.avatar ? (
                        <img
                          src={account.avatar}
                          alt=""
                        />
                      ) : (
                        account.displayName
                          ?.charAt(0)
                          .toUpperCase() || "M"
                      )}
                    </div>
  
                    <div className="account-option-info">
                      <strong>
                        {account.username ||
                          account.displayName}
                      </strong>
  
                      <span>
                        {account.followers
                          ? `${Number(
                              account.followers
                            ).toLocaleString()} followers`
                          : "Follower data not added"}
                      </span>
                    </div>
  
                    {account.id ===
                      activeAccount.id && (
                      <Check
                        size={15}
                        className="account-check"
                      />
                    )}
                  </button>
                ))}
              </div>
  
              <Link
                to="/accounts"
                className="account-add-link"
                onClick={() => setOpen(false)}
              >
                <Plus size={15} />
                Add Instagram account
              </Link>
            </div>
          </>
        )}
      </div>
    );
  }
  
  export default AccountSwitcher;
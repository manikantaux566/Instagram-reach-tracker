import {
    Database,
    Download,
    FileJson,
    Trash2,
    Upload,
    Users,
    CheckCircle2,
    AlertTriangle,
  } from "lucide-react";
  import { useRef, useState } from "react";
  
  import { useContent } from "../../context/ContentContext";
  import { useAccounts } from "../../context/AccountContext";
  
  import "./Data.css";
  
  function Data() {
    const {
      content,
      allContent,
      replaceContent,
      clearContent,
      clearAllContent,
    } = useContent();
  
    const {
      accounts,
      activeAccount,
      addAccount,
      removeAccount,
      switchAccount,
    } = useAccounts();
  
    const fileInputRef = useRef(null);
  
    const [accountName, setAccountName] = useState("");
    const [importMessage, setImportMessage] = useState("");
    const [messageType, setMessageType] = useState("success");
  
    const showMessage = (message, type = "success") => {
      setImportMessage(message);
      setMessageType(type);
  
      window.setTimeout(() => {
        setImportMessage("");
      }, 4000);
    };
  
    const formatNumber = (value) =>
      new Intl.NumberFormat("en-IN").format(
        Number(value) || 0
      );
  
    /* --------------------------------
       EXPORT
    -------------------------------- */
  
    const exportData = () => {
      const payload = {
        app: "Instagram Reach Intelligence",
        version: 3,
        exportedAt: new Date().toISOString(),
        accounts,
        content: allContent,
      };
  
      const blob = new Blob(
        [JSON.stringify(payload, null, 2)],
        {
          type: "application/json",
        }
      );
  
      const url = URL.createObjectURL(blob);
  
      const link = document.createElement("a");
      link.href = url;
      link.download =
        "instagram-reach-intelligence-backup.json";
  
      document.body.appendChild(link);
      link.click();
      link.remove();
  
      URL.revokeObjectURL(url);
  
      showMessage("Backup exported successfully.");
    };
  
    /* --------------------------------
       IMPORT
    -------------------------------- */
  
    const handleImport = (event) => {
      const file = event.target.files?.[0];
  
      if (!file) return;
  
      const reader = new FileReader();
  
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
  
          const importedContent = Array.isArray(parsed)
            ? parsed
            : parsed.content;
  
          if (!Array.isArray(importedContent)) {
            throw new Error(
              "This file does not contain valid analytics data."
            );
          }
  
          const cleaned = importedContent.map(
            (item, index) => ({
              ...item,
              source: "imported",
              importedAt: new Date().toISOString(),
              id:
                item.id ||
                `imported_${Date.now()}_${index}_${Math.random()
                  .toString(36)
                  .slice(2, 7)}`,
            })
          );
  
          replaceContent(cleaned);
  
          showMessage(
            `${formatNumber(
              cleaned.length
            )} records imported into @${activeAccount?.username || "current account"}.`
          );
        } catch (error) {
          showMessage(
            error.message ||
              "Unable to import this JSON file.",
            "error"
          );
        }
  
        event.target.value = "";
      };
  
      reader.onerror = () => {
        showMessage(
          "Unable to read the selected file.",
          "error"
        );
  
        event.target.value = "";
      };
  
      reader.readAsText(file);
    };
  
    /* --------------------------------
       ADD ACCOUNT
    -------------------------------- */
  
    const handleAddAccount = () => {
      const username = accountName
        .trim()
        .replace(/^@/, "");
  
      if (!username) return;
  
      const exists = accounts.some(
        (account) =>
          account.username.toLowerCase() ===
          username.toLowerCase()
      );
  
      if (exists) {
        showMessage(
          "This Instagram account is already added.",
          "error"
        );
        return;
      }
  
      addAccount({
        username,
        displayName: username,
      });
  
      setAccountName("");
  
      showMessage(
        `@${username} added successfully.`
      );
    };
  
    /* --------------------------------
       REMOVE CURRENT ACCOUNT DATA
    -------------------------------- */
  
    const handleRemoveCurrentData = () => {
      if (!activeAccount || content.length === 0) {
        return;
      }
  
      const confirmed = window.confirm(
        `Remove all ${content.length} records from @${activeAccount.username}?\n\nThis action cannot be undone.`
      );
  
      if (!confirmed) return;
  
      clearContent();
  
      showMessage(
        `All analytics for @${activeAccount.username} were removed.`
      );
    };
  
    /* --------------------------------
       REMOVE ALL CONTENT
    -------------------------------- */
  
    const handleRemoveAllData = () => {
      if (allContent.length === 0) return;
  
      const confirmed = window.confirm(
        `Delete all ${allContent.length} analytics records across every account?\n\nThis action cannot be undone.`
      );
  
      if (!confirmed) return;
  
      clearAllContent();
  
      showMessage(
        "All analytics records have been removed."
      );
    };
  
    /* --------------------------------
       DELETE ACCOUNT
    -------------------------------- */
  
    const handleDeleteAccount = (account) => {
      if (accounts.length <= 1) {
        showMessage(
          "At least one Instagram account must remain.",
          "error"
        );
        return;
      }
  
      const accountRecords = allContent.filter(
        (item) => item.accountId === account.id
      );
  
      const confirmed = window.confirm(
        `Delete @${account.username}?\n\n${accountRecords.length} analytics records belonging to this account will also be removed.`
      );
  
      if (!confirmed) return;
  
      removeAccount(account.id);
  
      if (account.id === activeAccount?.id) {
        const nextAccount = accounts.find(
          (item) => item.id !== account.id
        );
  
        if (nextAccount) {
          switchAccount(nextAccount.id);
        }
      }
  
      showMessage(
        `@${account.username} was removed.`
      );
    };
  
    const totalRecords = allContent.length;
  
    return (
      <section className="page-section data-page">
        {/* PAGE HEADER */}
  
        <div className="page-intro">
          <span className="eyebrow">
            DATA MANAGEMENT
          </span>
  
          <h2>Data & Accounts</h2>
  
          <p>
            Manage your local analytics, backups,
            imports, and Instagram profiles.
          </p>
        </div>
  
        {/* MESSAGE */}
  
        {importMessage && (
          <div
            className={`data-message ${
              messageType === "error"
                ? "error"
                : "success"
            }`}
          >
            {messageType === "error" ? (
              <AlertTriangle size={15} />
            ) : (
              <CheckCircle2 size={15} />
            )}
  
            <span>{importMessage}</span>
          </div>
        )}
  
        {/* SUMMARY */}
  
        <div className="data-summary-grid">
          <article className="data-summary-card">
            <div className="summary-icon accounts">
              <Users size={17} />
            </div>
  
            <div>
              <span>ACCOUNTS</span>
  
              <strong>
                {formatNumber(accounts.length)}
              </strong>
  
              <small>
                Instagram profiles tracked
              </small>
            </div>
          </article>
  
          <article className="data-summary-card">
            <div className="summary-icon active">
              <Database size={17} />
            </div>
  
            <div>
              <span>ACTIVE ACCOUNT</span>
  
              <strong className="summary-username">
                {activeAccount
                  ? `@${activeAccount.username}`
                  : "None"}
              </strong>
  
              <small>
                {formatNumber(content.length)} records
              </small>
            </div>
          </article>
  
          <article className="data-summary-card">
            <div className="summary-icon records">
              <FileJson size={17} />
            </div>
  
            <div>
              <span>TOTAL RECORDS</span>
  
              <strong>
                {formatNumber(totalRecords)}
              </strong>
  
              <small>
                Across all accounts
              </small>
            </div>
          </article>
        </div>
  
        {/* ACCOUNT MANAGEMENT */}
  
        <div className="data-section-label">
          <span>ACCOUNT MANAGEMENT</span>
        </div>
  
        <div className="data-card">
          <div className="data-card-header">
            <div className="data-card-icon">
              <Users size={18} />
            </div>
  
            <div>
              <h3>Track multiple accounts</h3>
  
              <p>
                Keep analytics completely separated
                between your Instagram profiles.
              </p>
            </div>
          </div>
  
          <div className="account-add-row">
            <div className="account-input">
              <span>@</span>
  
              <input
                value={accountName}
                onChange={(event) =>
                  setAccountName(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleAddAccount();
                  }
                }}
                placeholder="username"
                aria-label="Instagram username"
              />
            </div>
  
            <button
              type="button"
              className="data-primary-button"
              onClick={handleAddAccount}
              disabled={!accountName.trim()}
            >
              <Users size={14} />
              Add Account
            </button>
          </div>
  
          {/* ACCOUNT LIST */}
  
          <div className="account-management-list">
            {accounts.length === 0 ? (
              <div className="accounts-empty">
                <Users size={18} />
  
                <div>
                  <strong>
                    No accounts added
                  </strong>
  
                  <span>
                    Add an Instagram account above.
                  </span>
                </div>
              </div>
            ) : (
              accounts.map((account) => {
                const recordCount =
                  allContent.filter(
                    (item) =>
                      item.accountId === account.id
                  ).length;
  
                const isActive =
                  account.id === activeAccount?.id;
  
                return (
                  <div
                    className={`account-management-item ${
                      isActive ? "active" : ""
                    }`}
                    key={account.id}
                  >
                    <button
                      type="button"
                      className="account-main-button"
                      onClick={() =>
                        switchAccount(account.id)
                      }
                    >
                      <div className="account-management-avatar">
                        {account.username
                          ?.charAt(0)
                          .toUpperCase() || "M"}
                      </div>
  
                      <div className="account-item-info">
                        <strong>
                          @{account.username}
                        </strong>
  
                        <span>
                          {formatNumber(recordCount)}{" "}
                          records
                        </span>
                      </div>
                    </button>
  
                    {isActive && (
                      <span className="active-account-label">
                        Active
                      </span>
                    )}
  
                    <button
                      type="button"
                      className="account-delete-button"
                      onClick={() =>
                        handleDeleteAccount(account)
                      }
                      disabled={accounts.length <= 1}
                      aria-label={`Delete @${account.username}`}
                      title={
                        accounts.length <= 1
                          ? "At least one account is required"
                          : `Delete @${account.username}`
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
  
        {/* DATA ACTIONS */}
  
        <div className="data-section-label">
          <span>DATA & BACKUPS</span>
        </div>
  
        <div className="data-grid">
          {/* CURRENT ACCOUNT */}
  
          <article className="data-card data-action-card">
            <div className="data-card-header">
              <div className="data-card-icon">
                <Database size={18} />
              </div>
  
              <div>
                <span className="panel-eyebrow">
                  CURRENT ACCOUNT
                </span>
  
                <h3>
                  {activeAccount
                    ? `@${activeAccount.username}`
                    : "No active account"}
                </h3>
  
                <p>
                  Remove analytics belonging only to
                  the currently selected account.
                </p>
              </div>
            </div>
  
            <div className="action-card-footer">
              <div className="record-count">
                <strong>
                  {formatNumber(content.length)}
                </strong>
  
                <span>records</span>
              </div>
  
              <button
                type="button"
                className="data-danger-button"
                onClick={handleRemoveCurrentData}
                disabled={content.length === 0}
              >
                <Trash2 size={14} />
                Remove Account Data
              </button>
            </div>
          </article>
  
          {/* EXPORT */}
  
          <article className="data-card data-action-card">
            <div className="data-card-header">
              <div className="data-card-icon">
                <Download size={18} />
              </div>
  
              <div>
                <span className="panel-eyebrow">
                  BACKUP
                </span>
  
                <h3>Export your data</h3>
  
                <p>
                  Download all accounts and analytics
                  records as one JSON backup.
                </p>
              </div>
            </div>
  
            <div className="action-card-footer">
              <div className="record-count">
                <strong>
                  {formatNumber(totalRecords)}
                </strong>
  
                <span>records</span>
              </div>
  
              <button
                type="button"
                className="data-primary-button"
                onClick={exportData}
                disabled={totalRecords === 0}
              >
                <Download size={14} />
                Export JSON
              </button>
            </div>
          </article>
  
          {/* IMPORT */}
  
          <article className="data-card data-action-card">
            <div className="data-card-header">
              <div className="data-card-icon">
                <Upload size={18} />
              </div>
  
              <div>
                <span className="panel-eyebrow">
                  IMPORT
                </span>
  
                <h3>Import analytics</h3>
  
                <p>
                  Import JSON analytics into the
                  currently selected account.
                </p>
              </div>
            </div>
  
            <div className="action-card-footer">
              <div className="record-count">
                <strong>
                  {formatNumber(content.length)}
                </strong>
  
                <span>current records</span>
              </div>
  
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImport}
                  hidden
                />
  
                <button
                  type="button"
                  className="data-primary-button"
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                  disabled={!activeAccount}
                >
                  <Upload size={14} />
                  Choose JSON
                </button>
              </div>
            </div>
          </article>
  
          {/* DELETE ACCOUNT */}
  
          <article className="data-card data-action-card">
            <div className="data-card-header">
              <div className="data-card-icon danger">
                <Trash2 size={18} />
              </div>
  
              <div>
                <span className="panel-eyebrow">
                  ACCOUNT REMOVAL
                </span>
  
                <h3>Delete current account</h3>
  
                <p>
                  Permanently remove the selected
                  account and all of its analytics.
                </p>
              </div>
            </div>
  
            <div className="action-card-footer">
              <div className="record-count">
                <strong>
                  {formatNumber(content.length)}
                </strong>
  
                <span>account records</span>
              </div>
  
              <button
                type="button"
                className="data-danger-outline"
                onClick={() =>
                  activeAccount &&
                  handleDeleteAccount(activeAccount)
                }
                disabled={accounts.length <= 1}
              >
                <Trash2 size={14} />
                Delete Account
              </button>
            </div>
          </article>
        </div>
  
        {/* DANGER ZONE */}
  
        <div className="data-section-label danger-label">
          <span>DANGER ZONE</span>
        </div>
  
        <article className="data-danger-zone">
          <div className="danger-zone-info">
            <div className="danger-zone-icon">
              <AlertTriangle size={18} />
            </div>
  
            <div>
              <h3>Delete all analytics</h3>
  
              <p>
                Permanently remove every content record
                across every tracked account. Your
                account profiles will remain.
              </p>
            </div>
          </div>
  
          <button
            type="button"
            className="data-danger-button danger-zone-button"
            onClick={handleRemoveAllData}
            disabled={totalRecords === 0}
          >
            <Trash2 size={14} />
            Remove All Data
          </button>
        </article>
      </section>
    );
  }
  
  export default Data;
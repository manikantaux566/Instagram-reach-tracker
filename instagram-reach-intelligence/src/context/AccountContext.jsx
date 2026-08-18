import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
  } from "react";
  
  const AccountContext = createContext(null);
  
  const ACCOUNTS_KEY = "iri-accounts";
  const ACTIVE_ACCOUNT_KEY = "iri-active-account";
  
  function createId() {
    return `account_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 9)}`;
  }
  
  function loadAccounts() {
    try {
      const stored = localStorage.getItem(ACCOUNTS_KEY);
  
      if (!stored) {
        return [];
      }
  
      const parsed = JSON.parse(stored);
  
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error("Unable to load accounts:", error);
      return [];
    }
  }
  
  function loadActiveAccount() {
    return localStorage.getItem(ACTIVE_ACCOUNT_KEY) || "";
  }
  
  export function AccountProvider({ children }) {
    const [accounts, setAccounts] = useState(loadAccounts);
    const [activeAccountId, setActiveAccountId] =
      useState(loadActiveAccount);
  
    useEffect(() => {
      try {
        localStorage.setItem(
          ACCOUNTS_KEY,
          JSON.stringify(accounts)
        );
      } catch (error) {
        console.error("Unable to save accounts:", error);
      }
    }, [accounts]);
  
    useEffect(() => {
      if (activeAccountId) {
        localStorage.setItem(
          ACTIVE_ACCOUNT_KEY,
          activeAccountId
        );
      } else {
        localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
      }
    }, [activeAccountId]);
  
    useEffect(() => {
      if (
        accounts.length > 0 &&
        !accounts.some(
          (account) => account.id === activeAccountId
        )
      ) {
        setActiveAccountId(accounts[0].id);
      }
  
      if (accounts.length === 0) {
        setActiveAccountId("");
      }
    }, [accounts, activeAccountId]);
  
    const activeAccount = useMemo(
      () =>
        accounts.find(
          (account) => account.id === activeAccountId
        ) || null,
      [accounts, activeAccountId]
    );
  
    const addAccount = useCallback((accountData) => {
      const username = accountData.username
        .trim()
        .replace(/^@/, "");
  
      const account = {
        id: createId(),
        username,
        displayName:
          accountData.displayName?.trim() || username,
        avatar: accountData.avatar || "",
        createdAt: new Date().toISOString(),
      };
  
      setAccounts((current) => [...current, account]);
      setActiveAccountId(account.id);
  
      return account;
    }, []);
  
    const updateAccount = useCallback((id, updates) => {
      setAccounts((current) =>
        current.map((account) => {
          if (account.id !== id) {
            return account;
          }
  
          const nextUsername =
            updates.username !== undefined
              ? updates.username
                  .trim()
                  .replace(/^@/, "")
              : account.username;
  
          const nextDisplayName =
            updates.displayName !== undefined
              ? updates.displayName.trim()
              : account.displayName;
  
          return {
            ...account,
            ...updates,
            username: nextUsername,
            displayName:
              nextDisplayName || nextUsername,
            updatedAt: new Date().toISOString(),
          };
        })
      );
    }, []);
  
    const removeAccount = useCallback(
      (id) => {
        setAccounts((current) =>
          current.filter(
            (account) => account.id !== id
          )
        );
      },
      []
    );
  
    const switchAccount = useCallback((id) => {
      setActiveAccountId(id);
    }, []);
  
    const value = useMemo(
      () => ({
        accounts,
        activeAccount,
        activeAccountId,
        addAccount,
        updateAccount,
        removeAccount,
        switchAccount,
      }),
      [
        accounts,
        activeAccount,
        activeAccountId,
        addAccount,
        updateAccount,
        removeAccount,
        switchAccount,
      ]
    );
  
    return (
      <AccountContext.Provider value={value}>
        {children}
      </AccountContext.Provider>
    );
  }
  
  export function useAccounts() {
    const context = useContext(AccountContext);
  
    if (!context) {
      throw new Error(
        "useAccounts must be used inside AccountProvider"
      );
    }
  
    return context;
  }
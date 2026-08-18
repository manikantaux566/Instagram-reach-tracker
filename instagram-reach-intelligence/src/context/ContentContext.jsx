import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
  } from "react";
  
  import { useAccounts } from "./AccountContext";
  
  const ContentContext = createContext(null);
  
  const STORAGE_KEY = "iri-content";
  
  /* =========================================
     ID GENERATOR
  ========================================= */
  
  function generateContentId() {
    return `content_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 9)}`;
  }
  
  /* =========================================
     CONTENT NAME
  
     IMPORTANT:
     Priority is:
  
     1. audio
     2. contentName
     3. name
     4. title
     5. postId
  ========================================= */
  
  export function getContentName(item) {
    if (!item || typeof item !== "object") {
      return "Untitled content";
    }
  
    const audio = String(item.audio || "").trim();
  
    if (audio) {
      return audio;
    }
  
    const contentName = String(
      item.contentName || ""
    ).trim();
  
    if (contentName) {
      return contentName;
    }
  
    const name = String(item.name || "").trim();
  
    if (name) {
      return name;
    }
  
    const title = String(item.title || "").trim();
  
    if (title) {
      return title;
    }
  
    const postId = String(item.postId || "").trim();
  
    if (postId) {
      return postId;
    }
  
    return "Untitled content";
  }
  
  /* =========================================
     NORMALIZE CONTENT
  
     This also fixes old localStorage records.
  ========================================= */
  
  function normalizeContent(item) {
    if (!item || typeof item !== "object") {
      return null;
    }
  
    const now = new Date().toISOString();
  
    const normalizedAudio = String(
      item.audio || ""
    ).trim();
  
    const normalizedPostId = String(
      item.postId || ""
    ).trim();
  
    /*
     * IMPORTANT:
     * Audio is ALWAYS preferred as the display name.
     */
    const displayName =
      normalizedAudio ||
      String(item.contentName || "").trim() ||
      String(item.name || "").trim() ||
      String(item.title || "").trim() ||
      normalizedPostId ||
      "Untitled content";
  
    return {
      ...item,
  
      id: item.id || generateContentId(),
  
      /*
       * Keep the original fields.
       */
      postId: normalizedPostId,
  
      audio: normalizedAudio,
  
      /*
       * Store the same reliable display name
       * in all supported name fields.
       */
      contentName: displayName,
  
      name: displayName,
  
      title: displayName,
  
      createdAt:
        item.createdAt || now,
  
      updatedAt:
        item.updatedAt ||
        item.createdAt ||
        now,
    };
  }
  
  /* =========================================
     LOAD STORED CONTENT
  ========================================= */
  
  function loadStoredContent() {
    try {
      const stored =
        localStorage.getItem(STORAGE_KEY);
  
      if (!stored) {
        return [];
      }
  
      const parsed = JSON.parse(stored);
  
      if (!Array.isArray(parsed)) {
        return [];
      }
  
      return parsed
        .map(normalizeContent)
        .filter(Boolean);
    } catch (error) {
      console.error(
        "Unable to load stored Instagram data:",
        error
      );
  
      return [];
    }
  }
  
  /* =========================================
     PROVIDER
  ========================================= */
  
  export function ContentProvider({
    children,
  }) {
    const { activeAccountId } =
      useAccounts();
  
    const [allContent, setAllContent] =
      useState(loadStoredContent);
  
    /* =========================================
       SAVE TO LOCAL STORAGE
    ========================================= */
  
    useEffect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(allContent)
        );
      } catch (error) {
        console.error(
          "Unable to save Instagram data:",
          error
        );
      }
    }, [allContent]);
  
    /* =========================================
       ACTIVE ACCOUNT CONTENT
    ========================================= */
  
    const content = useMemo(() => {
      if (!activeAccountId) {
        return [];
      }
  
      return allContent.filter(
        (item) =>
          item.accountId === activeAccountId
      );
    }, [
      allContent,
      activeAccountId,
    ]);
  
    /* =========================================
       ADD CONTENT
    ========================================= */
  
    const addContent = useCallback(
      (item) => {
        if (!activeAccountId) {
          return false;
        }
  
        const now =
          new Date().toISOString();
  
        const normalized =
          normalizeContent(item);
  
        if (!normalized) {
          return false;
        }
  
        /*
         * Audio MUST be the primary display name.
         */
        const displayName =
          getContentName({
            ...normalized,
            audio: normalized.audio,
          });
  
        const contentItem = {
          ...normalized,
  
          accountId:
            activeAccountId,
  
          id:
            normalized.id ||
            generateContentId(),
  
          /*
           * Force all name fields to
           * the same correct value.
           */
          contentName: displayName,
  
          name: displayName,
  
          title: displayName,
  
          createdAt:
            normalized.createdAt ||
            now,
  
          updatedAt: now,
        };
  
        setAllContent((current) => [
          ...current,
          contentItem,
        ]);
  
        return true;
      },
      [activeAccountId]
    );
  
    /* =========================================
       UPDATE CONTENT
    ========================================= */
  
    const updateContent = useCallback(
      (id, updates) => {
        setAllContent((current) =>
          current.map((item) => {
            if (
              item.id !== id ||
              item.accountId !==
                activeAccountId
            ) {
              return item;
            }
  
            const merged = {
              ...item,
              ...updates,
            };
  
            /*
             * If audio was edited, it becomes
             * the new display name immediately.
             */
            const displayName =
              getContentName(merged);
  
            return {
              ...merged,
  
              accountId:
                activeAccountId,
  
              contentName: displayName,
  
              name: displayName,
  
              title: displayName,
  
              updatedAt:
                new Date().toISOString(),
            };
          })
        );
      },
      [activeAccountId]
    );
  
    /* =========================================
       DELETE CONTENT
    ========================================= */
  
    const deleteContent = useCallback(
      (id) => {
        setAllContent((current) =>
          current.filter(
            (item) =>
              !(
                item.id === id &&
                item.accountId ===
                  activeAccountId
              )
          )
        );
      },
      [activeAccountId]
    );
  
    /* =========================================
       CLEAR CONTENT
    ========================================= */
  
    const clearContent = useCallback(() => {
      if (!activeAccountId) {
        return;
      }
  
      setAllContent((current) =>
        current.filter(
          (item) =>
            item.accountId !==
            activeAccountId
        )
      );
    }, [activeAccountId]);
  
    /* =========================================
       REPLACE CONTENT
    ========================================= */
  
    const replaceContent = useCallback(
      (newContent) => {
        if (
          !Array.isArray(newContent) ||
          !activeAccountId
        ) {
          return false;
        }
  
        const now =
          new Date().toISOString();
  
        const accountData =
          newContent
            .map((item) => {
              const normalized =
                normalizeContent(item);
  
              if (!normalized) {
                return null;
              }
  
              const displayName =
                getContentName(
                  normalized
                );
  
              return {
                ...normalized,
  
                accountId:
                  activeAccountId,
  
                id:
                  normalized.id ||
                  generateContentId(),
  
                contentName:
                  displayName,
  
                name: displayName,
  
                title: displayName,
  
                createdAt:
                  normalized.createdAt ||
                  now,
  
                updatedAt: now,
              };
            })
            .filter(Boolean);
  
        setAllContent((current) => [
          ...current.filter(
            (item) =>
              item.accountId !==
              activeAccountId
          ),
          ...accountData,
        ]);
  
        return true;
      },
      [activeAccountId]
    );
  
    /* =========================================
       CONTEXT VALUE
    ========================================= */
  
    const value = useMemo(
      () => ({
        content,
        allContent,
  
        addContent,
        updateContent,
        deleteContent,
        clearContent,
        replaceContent,
  
        activeAccountId,
  
        getContentName,
      }),
      [
        content,
        allContent,
        addContent,
        updateContent,
        deleteContent,
        clearContent,
        replaceContent,
        activeAccountId,
      ]
    );
  
    return (
      <ContentContext.Provider
        value={value}
      >
        {children}
      </ContentContext.Provider>
    );
  }
  
  /* =========================================
     HOOK
  ========================================= */
  
  export function useContent() {
    const context =
      useContext(ContentContext);
  
    if (!context) {
      throw new Error(
        "useContent must be used inside ContentProvider"
      );
    }
  
    return context;
  }
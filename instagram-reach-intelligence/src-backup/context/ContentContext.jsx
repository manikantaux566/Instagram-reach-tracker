import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
  } from "react";
  
  const ContentContext = createContext(null);
  
  const STORAGE_KEY = "iri-content";
  
  function loadStoredContent() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
  
      if (!stored) {
        return [];
      }
  
      const parsed = JSON.parse(stored);
  
      return Array.isArray(parsed)
        ? parsed
        : [];
    } catch (error) {
      console.error(
        "Unable to load stored Instagram data:",
        error
      );
  
      return [];
    }
  }
  
  export function ContentProvider({ children }) {
    const [content, setContent] = useState(
      loadStoredContent
    );
  
    const [isInitialized, setIsInitialized] =
      useState(false);
  
    useEffect(() => {
      if (!isInitialized) {
        setIsInitialized(true);
        return;
      }
  
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(content)
        );
      } catch (error) {
        console.error(
          "Unable to save Instagram data:",
          error
        );
      }
    }, [content, isInitialized]);
  
    const addContent = useCallback((item) => {
      setContent((current) => [
        ...current,
        item,
      ]);
    }, []);
  
    const updateContent = useCallback(
      (id, updates) => {
        setContent((current) =>
          current.map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...updates,
                  updatedAt:
                    new Date().toISOString(),
                }
              : item
          )
        );
      },
      []
    );
  
    const deleteContent = useCallback((id) => {
      setContent((current) =>
        current.filter(
          (item) => item.id !== id
        )
      );
    }, []);
  
    const clearContent = useCallback(() => {
      setContent([]);
    }, []);
  
    const replaceContent = useCallback(
      (newContent) => {
        if (!Array.isArray(newContent)) {
          return false;
        }
  
        setContent(newContent);
  
        return true;
      },
      []
    );
  
    return (
      <ContentContext.Provider
        value={{
          content,
          addContent,
          updateContent,
          deleteContent,
          clearContent,
          replaceContent,
        }}
      >
        {children}
      </ContentContext.Provider>
    );
  }
  
  export function useContent() {
    const context = useContext(ContentContext);
  
    if (!context) {
      throw new Error(
        "useContent must be used inside ContentProvider"
      );
    }
  
    return context;
  }
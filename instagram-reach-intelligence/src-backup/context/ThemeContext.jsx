import {
    createContext,
    useContext,
    useEffect,
    useState,
  } from "react";
  
  const ThemeContext = createContext(null);
  
  export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
      return localStorage.getItem("iri-theme") || "dark";
    });
  
    useEffect(() => {
      document.documentElement.dataset.theme = theme;
      localStorage.setItem("iri-theme", theme);
    }, [theme]);
  
    const toggleTheme = () => {
      setTheme((currentTheme) =>
        currentTheme === "dark" ? "light" : "dark"
      );
    };
  
    return (
      <ThemeContext.Provider
        value={{
          theme,
          setTheme,
          toggleTheme,
        }}
      >
        {children}
      </ThemeContext.Provider>
    );
  }
  
  export function useTheme() {
    const context = useContext(ThemeContext);
  
    if (!context) {
      throw new Error(
        "useTheme must be used inside ThemeProvider"
      );
    }
  
    return context;
  }
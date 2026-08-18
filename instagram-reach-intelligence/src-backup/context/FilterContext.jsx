import {
    createContext,
    useContext,
    useMemo,
    useState,
  } from "react";
  
  const FilterContext = createContext(null);
  
  const defaultFilters = {
    dateRange: "all",
    startDate: "",
    endDate: "",
    contentType: "all",
    category: "all",
    performance: "all",
    search: "",
  };
  
  export function FilterProvider({ children }) {
    const [filters, setFilters] =
      useState(defaultFilters);
  
    const updateFilter = (key, value) => {
      setFilters((current) => ({
        ...current,
        [key]: value,
      }));
    };
  
    const updateFilters = (updates) => {
      setFilters((current) => ({
        ...current,
        ...updates,
      }));
    };
  
    const resetFilters = () => {
      setFilters(defaultFilters);
    };
  
    const value = useMemo(
      () => ({
        filters,
        updateFilter,
        updateFilters,
        resetFilters,
      }),
      [filters]
    );
  
    return (
      <FilterContext.Provider value={value}>
        {children}
      </FilterContext.Provider>
    );
  }
  
  export function useFilters() {
    const context =
      useContext(FilterContext);
  
    if (!context) {
      throw new Error(
        "useFilters must be used inside FilterProvider"
      );
    }
  
    return context;
  }
import {
    Search,
    SlidersHorizontal,
    X,
  } from "lucide-react";
  
  import "./ContentFilters.css";
  
  function ContentFilters({
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    categoryFilter,
    setCategoryFilter,
    categories = [],
    sortBy,
    setSortBy,
    onClear,
  }) {
    const hasFilters =
      search ||
      typeFilter !== "all" ||
      categoryFilter !== "all" ||
      sortBy !== "date";
  
    return (
      <div className="content-filters">
  
        {/* SEARCH */}
  
        <div className="content-search-box">
          <Search size={15} />
  
          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search content..."
            aria-label="Search content"
          />
  
          {search && (
            <button
              type="button"
              className="content-search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
  
        {/* FILTER LABEL */}
  
        <div className="content-filter-label">
          <SlidersHorizontal size={14} />
          <span>Filters</span>
        </div>
  
        {/* TYPE */}
  
        <div className="content-filter-control">
          <label htmlFor="content-type-filter">
            Type
          </label>
  
          <select
            id="content-type-filter"
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(event.target.value)
            }
          >
            <option value="all">
              All types
            </option>
  
            <option value="reel">
              Reel
            </option>
  
            <option value="image">
              Image
            </option>
  
            <option value="carousel">
              Carousel
            </option>
  
            <option value="story">
              Story
            </option>
          </select>
        </div>
  
        {/* CATEGORY */}
  
        <div className="content-filter-control">
          <label htmlFor="content-category-filter">
            Category
          </label>
  
          <select
            id="content-category-filter"
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(event.target.value)
            }
          >
            <option value="all">
              All categories
            </option>
  
            {categories.map((category) => (
              <option
                key={category}
                value={category}
              >
                {category}
              </option>
            ))}
          </select>
        </div>
  
        {/* SORT */}
  
        <div className="content-filter-control">
          <label htmlFor="content-sort-filter">
            Sort
          </label>
  
          <select
            id="content-sort-filter"
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value)
            }
          >
            <option value="date">
              Latest
            </option>
  
            <option value="reach">
              Reach
            </option>
  
            <option value="engagement">
              Engagement
            </option>
  
            <option value="likes">
              Likes
            </option>
  
            <option value="shares">
              Shares
            </option>
  
            <option value="saves">
              Saves
            </option>
          </select>
        </div>
  
        {/* CLEAR */}
  
        {hasFilters && (
          <button
            type="button"
            className="content-clear-filters"
            onClick={onClear}
          >
            <X size={13} />
            Clear
          </button>
        )}
      </div>
    );
  }
  
  export default ContentFilters;
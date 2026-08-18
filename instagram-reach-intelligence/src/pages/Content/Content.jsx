import {
    BarChart3,
    FileText,
    Heart,
    MessageCircle,
    Plus,
    Share2,
    Users,
    Pencil,
    Trash2,
  } from "lucide-react";
  
  import {
    Link,
    useNavigate,
  } from "react-router-dom";
  
  import {
    useMemo,
    useState,
  } from "react";
  
  import { useContent } from "../../context/ContentContext";
  import { useAccounts } from "../../context/AccountContext";
  
  import ContentFilters from "../../components/content/ContentFilters";
  
  import "./Content.css";
  
  /* =========================================
     NUMBER FORMAT
  ========================================= */
  
  function formatNumber(value = 0) {
    return new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(Number(value) || 0);
  }
  
  /* =========================================
     ENGAGEMENT
  ========================================= */
  
  function getEngagement(item) {
    return (
      (Number(item.likes) || 0) +
      (Number(item.comments) || 0) +
      (Number(item.shares) || 0) +
      (Number(item.saves) || 0)
    );
  }
  
  /* =========================================
     ENGAGEMENT RATE
  ========================================= */
  
  function getEngagementRate(item) {
    const reach =
      Number(item.reach) || 0;
  
    if (!reach) {
      return 0;
    }
  
    return (
      (getEngagement(item) / reach) *
      100
    );
  }
  
  /* =========================================
     CONTENT DISPLAY NAME
  
     IMPORTANT:
     Audio/Song is the visible content name.
  
     Example:
  
     audio    = Samajavaragamana
     category = Movie edits
  
     UI:
  
     Samajavaragamana
     Movie edits
  ========================================= */
  
  function getDisplayName(item) {
    const audio = String(
      item.audio || ""
    ).trim();
  
    if (audio) {
      return audio;
    }
  
    const contentName = String(
      item.contentName || ""
    ).trim();
  
    if (contentName) {
      return contentName;
    }
  
    const name = String(
      item.name || ""
    ).trim();
  
    if (name) {
      return name;
    }
  
    const title = String(
      item.title || ""
    ).trim();
  
    if (title) {
      return title;
    }
  
    const postId = String(
      item.postId || ""
    ).trim();
  
    if (postId) {
      return postId;
    }
  
    return "Untitled content";
  }
  
  /* =========================================
     CONTENT TYPE LETTER
  ========================================= */
  
  function getTypeLetter(type) {
    const normalized =
      String(type || "").toLowerCase();
  
    if (normalized === "reel") {
      return "R";
    }
  
    if (normalized === "carousel") {
      return "C";
    }
  
    if (normalized === "story") {
      return "S";
    }
  
    return "P";
  }
  
  /* =========================================
     CONTENT PAGE
  ========================================= */
  
  function Content() {
    const navigate = useNavigate();
  
    const {
      content = [],
      deleteContent,
    } = useContent();
  
    const { activeAccount } =
      useAccounts();
  
    const [search, setSearch] =
      useState("");
  
    const [typeFilter, setTypeFilter] =
      useState("all");
  
    const [categoryFilter, setCategoryFilter] =
      useState("all");
  
    const [sortBy, setSortBy] =
      useState("date");
  
    /* =========================================
       ACTIVE ACCOUNT CONTENT
    ========================================= */
  
    const accountContent = useMemo(() => {
      if (!activeAccount) {
        return [];
      }
  
      return content.filter(
        (item) =>
          item.accountId ===
            activeAccount.id ||
          !item.accountId
      );
    }, [
      content,
      activeAccount,
    ]);
  
    /* =========================================
       CATEGORY FILTER OPTIONS
    ========================================= */
  
    const categories = useMemo(() => {
      const values =
        accountContent
          .map((item) =>
            String(
              item.category || ""
            ).trim()
          )
          .filter(Boolean);
  
      return [
        ...new Set(values),
      ].sort();
    }, [accountContent]);
  
    /* =========================================
       FILTER + SEARCH + SORT
    ========================================= */
  
    const filteredContent = useMemo(() => {
      let result = [
        ...accountContent,
      ];
  
      const searchValue =
        search.trim().toLowerCase();
  
      if (searchValue) {
        result = result.filter(
          (item) => {
            const displayName =
              getDisplayName(
                item
              ).toLowerCase();
  
            const postId =
              String(
                item.postId || ""
              ).toLowerCase();
  
            const audio =
              String(
                item.audio || ""
              ).toLowerCase();
  
            const caption =
              String(
                item.caption || ""
              ).toLowerCase();
  
            const category =
              String(
                item.category || ""
              ).toLowerCase();
  
            const type =
              String(
                item.contentType || ""
              ).toLowerCase();
  
            return (
              displayName.includes(
                searchValue
              ) ||
              postId.includes(
                searchValue
              ) ||
              audio.includes(
                searchValue
              ) ||
              caption.includes(
                searchValue
              ) ||
              category.includes(
                searchValue
              ) ||
              type.includes(
                searchValue
              )
            );
          }
        );
      }
  
      if (typeFilter !== "all") {
        result = result.filter(
          (item) =>
            String(
              item.contentType || ""
            ).toLowerCase() ===
            typeFilter.toLowerCase()
        );
      }
  
      if (
        categoryFilter !==
        "all"
      ) {
        result = result.filter(
          (item) =>
            String(
              item.category || ""
            ) === categoryFilter
        );
      }
  
      result.sort((a, b) => {
        if (sortBy === "reach") {
          return (
            (Number(b.reach) || 0) -
            (Number(a.reach) || 0)
          );
        }
  
        if (
          sortBy === "engagement"
        ) {
          return (
            getEngagement(b) -
            getEngagement(a)
          );
        }
  
        if (sortBy === "likes") {
          return (
            (Number(b.likes) || 0) -
            (Number(a.likes) || 0)
          );
        }
  
        if (sortBy === "shares") {
          return (
            (Number(b.shares) || 0) -
            (Number(a.shares) || 0)
          );
        }
  
        if (sortBy === "saves") {
          return (
            (Number(b.saves) || 0) -
            (Number(a.saves) || 0)
          );
        }
  
        return (
          new Date(
            b.date || 0
          ).getTime() -
          new Date(
            a.date || 0
          ).getTime()
        );
      });
  
      return result;
    }, [
      accountContent,
      search,
      typeFilter,
      categoryFilter,
      sortBy,
    ]);
  
    /* =========================================
       STATS
    ========================================= */
  
    const stats = useMemo(() => {
      return {
        posts:
          accountContent.length,
  
        reach:
          accountContent.reduce(
            (total, item) =>
              total +
              (Number(
                item.reach
              ) || 0),
            0
          ),
  
        likes:
          accountContent.reduce(
            (total, item) =>
              total +
              (Number(
                item.likes
              ) || 0),
            0
          ),
  
        comments:
          accountContent.reduce(
            (total, item) =>
              total +
              (Number(
                item.comments
              ) || 0),
            0
          ),
  
        shares:
          accountContent.reduce(
            (total, item) =>
              total +
              (Number(
                item.shares
              ) || 0),
            0
          ),
      };
    }, [accountContent]);
  
    /* =========================================
       CLEAR FILTERS
    ========================================= */
  
    function clearFilters() {
      setSearch("");
      setTypeFilter("all");
      setCategoryFilter("all");
      setSortBy("date");
    }
  
    /* =========================================
       DELETE
    ========================================= */
  
    function handleDelete(id) {
      const confirmed =
        window.confirm(
          "Delete this content record? This action cannot be undone."
        );
  
      if (!confirmed) {
        return;
      }
  
      deleteContent(id);
    }
  
    /* =========================================
       EDIT
    ========================================= */
  
    function handleEdit(id) {
      navigate(
        `/edit-content/${id}`
      );
    }
  
    /* =========================================
       RENDER
    ========================================= */
  
    return (
      <section className="content-page">
  
        {/* HEADER */}
  
        <div className="content-heading">
          <div>
            <div className="content-title-row">
              <h2>
                Content Library
              </h2>
  
              {activeAccount && (
                <span className="content-account-pill">
                  @{activeAccount.username}
                </span>
              )}
            </div>
  
            <p>
              Review, filter and analyze
              your Instagram content
              performance.
            </p>
          </div>
  
          <Link
            to="/add-content"
            className="content-add-button"
          >
            <Plus size={15} />
            Add Content
          </Link>
        </div>
  
        {/* STATS */}
  
        <div className="content-stat-grid">
  
          <div className="content-stat-card">
            <div className="content-stat-icon">
              <FileText size={16} />
            </div>
  
            <div>
              <span>POSTS</span>
  
              <strong>
                {formatNumber(
                  stats.posts
                )}
              </strong>
            </div>
          </div>
  
          <div className="content-stat-card">
            <div className="content-stat-icon reach">
              <Users size={16} />
            </div>
  
            <div>
              <span>REACH</span>
  
              <strong>
                {formatNumber(
                  stats.reach
                )}
              </strong>
            </div>
          </div>
  
          <div className="content-stat-card">
            <div className="content-stat-icon likes">
              <Heart size={16} />
            </div>
  
            <div>
              <span>LIKES</span>
  
              <strong>
                {formatNumber(
                  stats.likes
                )}
              </strong>
            </div>
          </div>
  
          <div className="content-stat-card">
            <div className="content-stat-icon comments">
              <MessageCircle
                size={16}
              />
            </div>
  
            <div>
              <span>
                COMMENTS
              </span>
  
              <strong>
                {formatNumber(
                  stats.comments
                )}
              </strong>
            </div>
          </div>
  
          <div className="content-stat-card">
            <div className="content-stat-icon shares">
              <Share2 size={16} />
            </div>
  
            <div>
              <span>SHARES</span>
  
              <strong>
                {formatNumber(
                  stats.shares
                )}
              </strong>
            </div>
          </div>
  
        </div>
  
        {/* FILTERS */}
  
        <ContentFilters
          search={search}
          setSearch={setSearch}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          categoryFilter={
            categoryFilter
          }
          setCategoryFilter={
            setCategoryFilter
          }
          categories={categories}
          sortBy={sortBy}
          setSortBy={setSortBy}
          onClear={clearFilters}
        />
  
        {/* CONTENT */}
  
        {filteredContent.length ===
        0 ? (
          <div className="content-empty-state">
  
            <div className="content-empty-icon">
              <BarChart3 size={22} />
            </div>
  
            <h3>
              {accountContent.length ===
              0
                ? "No content recorded yet"
                : "No matching content"}
            </h3>
  
            <p>
              {accountContent.length ===
              0
                ? "Add your Instagram content to start tracking reach, engagement and performance."
                : "Try changing your search or filter settings."}
            </p>
  
            {accountContent.length ===
            0 ? (
              <Link
                to="/add-content"
                className="content-empty-button"
              >
                <Plus size={14} />
                Add Content
              </Link>
            ) : (
              <button
                type="button"
                className="content-empty-button"
                onClick={
                  clearFilters
                }
              >
                Clear Filters
              </button>
            )}
  
          </div>
        ) : (
          <div className="content-table-wrapper">
  
            <table className="content-table">
  
              <thead>
                <tr>
                  <th>CONTENT</th>
                  <th>DATE</th>
                  <th>TYPE</th>
                  <th>REACH</th>
                  <th>
                    ENGAGEMENT
                  </th>
                  <th>LIKES</th>
                  <th>
                    COMMENTS
                  </th>
                  <th>SHARES</th>
                  <th>ACTION</th>
                </tr>
              </thead>
  
              <tbody>
  
                {filteredContent.map(
                  (item) => {
                    const engagementRate =
                      getEngagementRate(
                        item
                      );
  
                    const displayName =
                      getDisplayName(
                        item
                      );
  
                    const category =
                      String(
                        item.category ||
                          ""
                      ).trim();
  
                    return (
                      <tr
                        key={item.id}
                      >
  
                        {/* CONTENT */}
  
                        <td>
                          <div className="content-name-cell">
  
                            <div className="content-thumb">
                              {getTypeLetter(
                                item.contentType
                              )}
                            </div>
  
                            <div className="content-name-details">
  
                              <strong
                                title={
                                  displayName
                                }
                              >
                                {displayName}
                              </strong>
  
                              <span
                                title={
                                  category ||
                                  "Uncategorized"
                                }
                              >
                                {category ||
                                  "Uncategorized"}
                              </span>
  
                            </div>
  
                          </div>
                        </td>
  
                        {/* DATE */}
  
                        <td>
                          {item.date
                            ? new Date(
                                item.date
                              ).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month:
                                    "short",
                                  year:
                                    "numeric",
                                }
                              )
                            : "—"}
                        </td>
  
                        {/* TYPE */}
  
                        <td>
                          <span className="content-type">
                            {item.contentType ||
                              "Unknown"}
                          </span>
                        </td>
  
                        {/* REACH */}
  
                        <td>
                          <strong className="table-primary-value">
                            {formatNumber(
                              item.reach
                            )}
                          </strong>
                        </td>
  
                        {/* ENGAGEMENT */}
  
                        <td>
                          <span className="engagement-value">
                            {engagementRate.toFixed(
                              2
                            )}
                            %
                          </span>
                        </td>
  
                        {/* LIKES */}
  
                        <td>
                          <span className="table-stat">
                            <Heart
                              size={13}
                            />
  
                            {formatNumber(
                              item.likes
                            )}
                          </span>
                        </td>
  
                        {/* COMMENTS */}
  
                        <td>
                          <span className="table-stat">
                            <MessageCircle
                              size={13}
                            />
  
                            {formatNumber(
                              item.comments
                            )}
                          </span>
                        </td>
  
                        {/* SHARES */}
  
                        <td>
                          <span className="table-stat">
                            <Share2
                              size={13}
                            />
  
                            {formatNumber(
                              item.shares
                            )}
                          </span>
                        </td>
  
                        {/* ACTIONS */}
  
                        <td>
                          <div className="content-actions">
  
                            <button
                              type="button"
                              className="edit-content-button"
                              onClick={() =>
                                handleEdit(
                                  item.id
                                )
                              }
                              title="Edit content"
                              aria-label="Edit content"
                            >
                              <Pencil
                                size={14}
                              />
                            </button>
  
                            <button
                              type="button"
                              className="delete-content-button"
                              onClick={() =>
                                handleDelete(
                                  item.id
                                )
                              }
                              title="Delete content"
                              aria-label="Delete content"
                            >
                              <Trash2
                                size={14}
                              />
                            </button>
  
                          </div>
                        </td>
  
                      </tr>
                    );
                  }
                )}
  
              </tbody>
            </table>
          </div>
        )}
  
        {/* FOOTER */}
  
        {filteredContent.length >
          0 && (
          <div className="content-footer">
  
            <span>
              Showing{" "}
              <strong>
                {
                  filteredContent.length
                }
              </strong>{" "}
              of{" "}
              <strong>
                {
                  accountContent.length
                }
              </strong>{" "}
              records
            </span>
  
            <span>
              Data stored locally on
              this device
            </span>
  
          </div>
        )}
  
      </section>
    );
  }
  
  export default Content;
import {
    useMemo,
    useState,
  } from "react";
  
  import {
    ArrowLeft,
    Check,
    Hash,
    Plus,
    X,
  } from "lucide-react";
  
  import {
    Link,
    useNavigate,
  } from "react-router-dom";
  
  import { useContent } from "../../context/ContentContext";
  
  import {
    validateContent,
  } from "../../utils/validation/contentValidation";
  
  import "./AddContent.css";
  
  const initialForm = {
    postId: "",
    date: "",
    contentType: "reel",
    caption: "",
    category: "",
    audio: "",
    hashtags: [],
    postingTime: "",
    views: "",
    reach: "",
    impressions: "",
    likes: "",
    comments: "",
    shares: "",
    saves: "",
    profileVisits: "",
    followersGained: "",
    follows: "",
    unfollows: "",
    duration: "",
    hookType: "",
    contentFormat: "",
    mood: "",
    location: "",
    collaboration: false,
    ctaUsed: "",
  };
  
  const contentTypes = [
    {
      value: "reel",
      label: "Reel",
    },
    {
      value: "image",
      label: "Image",
    },
    {
      value: "carousel",
      label: "Carousel",
    },
    {
      value: "story",
      label: "Story",
    },
  ];
  
  const categories = [
    "Love",
    "Sad",
    "Mass",
    "Comedy",
    "Dialogue",
    "Songs",
    "Movie edits",
    "Trending",
    "Emotional",
    "Trailer",
    "Other",
  ];
  
  const hookTypes = [
    "Strong opening",
    "Question",
    "Dialogue",
    "Visual hook",
    "Trending audio",
    "Text hook",
    "None",
  ];
  
  const moods = [
    "Love",
    "Emotional",
    "Sad",
    "Mass",
    "Funny",
    "Energetic",
    "Calm",
    "Dark",
    "Inspirational",
  ];
  
  function AddContent() {
    const navigate = useNavigate();
  
    const { addContent } =
      useContent();
  
    const [form, setForm] =
      useState(initialForm);
  
    const [errors, setErrors] =
      useState({});
  
    const [hashtagInput, setHashtagInput] =
      useState("");
  
    const [isSaving, setIsSaving] =
      useState(false);
  
    const [success, setSuccess] =
      useState(false);
  
    /* =========================================
       ENGAGEMENT PREVIEW
    ========================================= */
  
    const engagementPreview =
      useMemo(() => {
        const reach =
          Number(form.reach) || 0;
  
        if (!reach) {
          return 0;
        }
  
        const engagement =
          (Number(form.likes) || 0) +
          (Number(form.comments) || 0) +
          (Number(form.shares) || 0) +
          (Number(form.saves) || 0);
  
        return (
          (engagement / reach) *
          100
        );
      }, [
        form.reach,
        form.likes,
        form.comments,
        form.shares,
        form.saves,
      ]);
  
    /* =========================================
       CHANGE
    ========================================= */
  
    function handleChange(event) {
      const {
        name,
        value,
        type,
        checked,
      } = event.target;
  
      setForm((current) => ({
        ...current,
  
        [name]:
          type === "checkbox"
            ? checked
            : value,
      }));
  
      if (errors[name]) {
        setErrors((current) => {
          const next = {
            ...current,
          };
  
          delete next[name];
  
          return next;
        });
      }
  
      setSuccess(false);
    }
  
    /* =========================================
       HASHTAG
    ========================================= */
  
    function addHashtag(event) {
      event.preventDefault();
  
      const cleaned =
        hashtagInput
          .trim()
          .replace(/^#/, "")
          .replace(/\s+/g, "");
  
      if (!cleaned) {
        return;
      }
  
      const exists =
        form.hashtags.some(
          (item) =>
            item.toLowerCase() ===
            cleaned.toLowerCase()
        );
  
      if (exists) {
        setHashtagInput("");
        return;
      }
  
      setForm((current) => ({
        ...current,
  
        hashtags: [
          ...current.hashtags,
          cleaned,
        ],
      }));
  
      setHashtagInput("");
    }
  
    function removeHashtag(
      hashtag
    ) {
      setForm((current) => ({
        ...current,
  
        hashtags:
          current.hashtags.filter(
            (item) =>
              item !== hashtag
          ),
      }));
    }
  
    /* =========================================
       SAVE
    ========================================= */
  
    function handleSubmit(event) {
      event.preventDefault();
  
      const validation =
        validateContent(form);
  
      if (!validation.isValid) {
        setErrors(
          validation.errors
        );
  
        const firstError =
          Object.keys(
            validation.errors
          )[0];
  
        if (firstError) {
          document
            .getElementById(
              `field-${firstError}`
            )
            ?.focus();
        }
  
        return;
      }
  
      setIsSaving(true);
  
      const now =
        new Date().toISOString();
  
      const generatedId =
        form.postId.trim() ||
        `content-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`;
  
      /*
       * IMPORTANT:
       *
       * audio = actual content name
       *
       * Example:
       *
       * Post ID:
       * reel-001
       *
       * Audio:
       * Samajavaragamana
       *
       * Category:
       * Movie edits
       *
       * Content page:
       *
       * Samajavaragamana
       * Movie edits
       */
  
      const audioName =
        String(
          form.audio || ""
        ).trim();
  
      const postId =
        String(
          form.postId || ""
        ).trim();
  
      const caption =
        String(
          form.caption || ""
        ).trim();
  
      /*
       * Audio is the primary name.
       * If audio is empty, use post ID.
       */
      const displayName =
        audioName ||
        postId ||
        caption ||
        generatedId;
  
      const numericFields = [
        "views",
        "reach",
        "impressions",
        "likes",
        "comments",
        "shares",
        "saves",
        "profileVisits",
        "followersGained",
        "follows",
        "unfollows",
        "duration",
      ];
  
      const cleanedData = {
        ...form,
  
        id: generatedId,
  
        /*
         * Preserve the user's Post ID.
         */
        postId:
          postId || generatedId,
  
        /*
         * Preserve the actual song/audio.
         */
        audio: audioName,
  
        /*
         * Explicit display name.
         */
        contentName:
          displayName,
  
        name:
          displayName,
  
        title:
          displayName,
  
        caption,
  
        category:
          String(
            form.category || ""
          ).trim(),
  
        createdAt: now,
  
        updatedAt: now,
      };
  
      numericFields.forEach(
        (field) => {
          cleanedData[field] =
            Number(
              form[field]
            ) || 0;
        }
      );
  
      const saved =
        addContent(
          cleanedData
        );
  
      setIsSaving(false);
  
      if (saved === false) {
        setSuccess(false);
        return;
      }
  
      setSuccess(true);
  
      setTimeout(() => {
        navigate("/content");
      }, 700);
    }
  
    /* =========================================
       RESET
    ========================================= */
  
    function handleReset() {
      setForm({
        ...initialForm,
        hashtags: [],
      });
  
      setErrors({});
  
      setHashtagInput("");
  
      setSuccess(false);
    }
  
    return (
      <section className="add-content-page page-section">
  
        <div className="add-content-top">
  
          <div>
  
            <Link
              to="/dashboard"
              className="back-link"
            >
              <ArrowLeft size={15} />
              Dashboard
            </Link>
  
            <span className="eyebrow">
              MANUAL DATA ENTRY
            </span>
  
            <h2>
              Add Content
            </h2>
  
            <p>
              Record the performance of
              an Instagram post, reel,
              carousel, or story.
            </p>
  
          </div>
  
          <div className="entry-status">
            <span className="status-dot" />
            Local storage
          </div>
  
        </div>
  
        {success && (
          <div className="form-success">
  
            <div>
              <Check size={17} />
            </div>
  
            <span>
              Content saved successfully.
            </span>
  
          </div>
        )}
  
        <form
          className="content-form"
          onSubmit={handleSubmit}
          noValidate
        >
  
          <div className="form-layout">
  
            <div className="form-main">
  
              {/* CONTENT INFORMATION */}
  
              <section className="form-card">
  
                <div className="form-card-header">
                  <div>
  
                    <span>
                      01
                    </span>
  
                    <div>
  
                      <h3>
                        Content information
                      </h3>
  
                      <p>
                        Basic information
                        about the content
                        you published.
                      </p>
  
                    </div>
  
                  </div>
                </div>
  
                <div className="form-grid">
  
                  <Field
                    id="postId"
                    label="Post ID"
                    placeholder="e.g. reel-001"
                    value={
                      form.postId
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.postId
                    }
                  />
  
                  <Field
                    id="date"
                    label="Published date"
                    type="date"
                    value={
                      form.date
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.date
                    }
                    required
                  />
  
                  <div className="form-field">
  
                    <label htmlFor="contentType">
                      Content type
                      <span>*</span>
                    </label>
  
                    <select
                      id="contentType"
                      name="contentType"
                      value={
                        form.contentType
                      }
                      onChange={
                        handleChange
                      }
                    >
                      {contentTypes.map(
                        (type) => (
                          <option
                            key={
                              type.value
                            }
                            value={
                              type.value
                            }
                          >
                            {
                              type.label
                            }
                          </option>
                        )
                      )}
                    </select>
  
                    {errors.contentType && (
                      <small className="field-error">
                        {
                          errors.contentType
                        }
                      </small>
                    )}
  
                  </div>
  
                  <div className="form-field">
  
                    <label htmlFor="category">
                      Category
                    </label>
  
                    <select
                      id="category"
                      name="category"
                      value={
                        form.category
                      }
                      onChange={
                        handleChange
                      }
                    >
                      <option value="">
                        Select category
                      </option>
  
                      {categories.map(
                        (category) => (
                          <option
                            key={
                              category
                            }
                            value={
                              category
                            }
                          >
                            {
                              category
                            }
                          </option>
                        )
                      )}
                    </select>
  
                  </div>
  
                  <Field
                    id="audio"
                    label="Audio / Song"
                    placeholder="e.g. Samajavaragamana"
                    value={
                      form.audio
                    }
                    onChange={
                      handleChange
                    }
                  />
  
                  <Field
                    id="postingTime"
                    label="Posting time"
                    type="time"
                    value={
                      form.postingTime
                    }
                    onChange={
                      handleChange
                    }
                  />
  
                  <div className="form-field full-width">
  
                    <label htmlFor="caption">
                      Caption
                    </label>
  
                    <textarea
                      id="caption"
                      name="caption"
                      rows="4"
                      placeholder="Write or paste your Instagram caption..."
                      value={
                        form.caption
                      }
                      onChange={
                        handleChange
                      }
                    />
  
                  </div>
  
                  {/* HASHTAGS */}
  
                  <div className="form-field full-width">
  
                    <label>
                      Hashtags
                    </label>
  
                    <div className="hashtag-input">
  
                      <Hash size={15} />
  
                      <input
                        value={
                          hashtagInput
                        }
                        onChange={(
                          event
                        ) =>
                          setHashtagInput(
                            event.target
                              .value
                          )
                        }
                        onKeyDown={(
                          event
                        ) => {
                          if (
                            event.key ===
                            "Enter"
                          ) {
                            addHashtag(
                              event
                            );
                          }
                        }}
                        placeholder="Type hashtag and press Enter"
                      />
  
                      <button
                        type="button"
                        onClick={
                          addHashtag
                        }
                        aria-label="Add hashtag"
                      >
                        <Plus size={15} />
                      </button>
  
                    </div>
  
                    {form.hashtags.length >
                      0 && (
                      <div className="hashtag-list">
  
                        {form.hashtags.map(
                          (
                            hashtag
                          ) => (
                            <span
                              key={
                                hashtag
                              }
                            >
                              #
                              {
                                hashtag
                              }
  
                              <button
                                type="button"
                                onClick={() =>
                                  removeHashtag(
                                    hashtag
                                  )
                                }
                                aria-label={`Remove ${hashtag}`}
                              >
                                <X
                                  size={
                                    12
                                  }
                                />
                              </button>
  
                            </span>
                          )
                        )}
  
                      </div>
                    )}
  
                  </div>
  
                </div>
  
              </section>
  
              {/* PERFORMANCE */}
  
              <section className="form-card">
  
                <div className="form-card-header">
  
                  <div>
  
                    <span>
                      02
                    </span>
  
                    <div>
  
                      <h3>
                        Performance
                      </h3>
  
                      <p>
                        Enter the numbers
                        from Instagram
                        Insights.
                      </p>
  
                    </div>
  
                  </div>
  
                </div>
  
                <div className="form-grid metrics-form-grid">
  
                  <NumberField
                    id="views"
                    label="Views"
                    value={
                      form.views
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.views
                    }
                  />
  
                  <NumberField
                    id="reach"
                    label="Reach"
                    value={
                      form.reach
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.reach
                    }
                    required
                  />
  
                  <NumberField
                    id="impressions"
                    label="Impressions"
                    value={
                      form.impressions
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.impressions
                    }
                  />
  
                  <NumberField
                    id="likes"
                    label="Likes"
                    value={
                      form.likes
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.likes
                    }
                  />
  
                  <NumberField
                    id="comments"
                    label="Comments"
                    value={
                      form.comments
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.comments
                    }
                  />
  
                  <NumberField
                    id="shares"
                    label="Shares"
                    value={
                      form.shares
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.shares
                    }
                  />
  
                  <NumberField
                    id="saves"
                    label="Saves"
                    value={
                      form.saves
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.saves
                    }
                  />
  
                  <NumberField
                    id="profileVisits"
                    label="Profile visits"
                    value={
                      form.profileVisits
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.profileVisits
                    }
                  />
  
                  <NumberField
                    id="followersGained"
                    label="Followers gained"
                    value={
                      form.followersGained
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.followersGained
                    }
                  />
  
                  <NumberField
                    id="follows"
                    label="Follows"
                    value={
                      form.follows
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.follows
                    }
                  />
  
                  <NumberField
                    id="unfollows"
                    label="Unfollows"
                    value={
                      form.unfollows
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.unfollows
                    }
                  />
  
                </div>
  
              </section>
  
              {/* CONTENT ATTRIBUTES */}
  
              <section className="form-card">
  
                <div className="form-card-header">
  
                  <div>
  
                    <span>
                      03
                    </span>
  
                    <div>
  
                      <h3>
                        Content attributes
                      </h3>
  
                      <p>
                        Optional information
                        that helps identify
                        patterns.
                      </p>
  
                    </div>
  
                  </div>
  
                </div>
  
                <div className="form-grid">
  
                  <NumberField
                    id="duration"
                    label="Duration (seconds)"
                    value={
                      form.duration
                    }
                    onChange={
                      handleChange
                    }
                    error={
                      errors.duration
                    }
                  />
  
                  <div className="form-field">
  
                    <label htmlFor="hookType">
                      Hook type
                    </label>
  
                    <select
                      id="hookType"
                      name="hookType"
                      value={
                        form.hookType
                      }
                      onChange={
                        handleChange
                      }
                    >
                      <option value="">
                        Select hook
                      </option>
  
                      {hookTypes.map(
                        (hook) => (
                          <option
                            key={hook}
                            value={hook}
                          >
                            {hook}
                          </option>
                        )
                      )}
                    </select>
  
                  </div>
  
                  <Field
                    id="contentFormat"
                    label="Content format"
                    placeholder="e.g. Beat sync edit"
                    value={
                      form.contentFormat
                    }
                    onChange={
                      handleChange
                    }
                  />
  
                  <div className="form-field">
  
                    <label htmlFor="mood">
                      Mood
                    </label>
  
                    <select
                      id="mood"
                      name="mood"
                      value={
                        form.mood
                      }
                      onChange={
                        handleChange
                      }
                    >
                      <option value="">
                        Select mood
                      </option>
  
                      {moods.map(
                        (mood) => (
                          <option
                            key={mood}
                            value={mood}
                          >
                            {mood}
                          </option>
                        )
                      )}
                    </select>
  
                  </div>
  
                  <Field
                    id="location"
                    label="Location"
                    placeholder="Optional location"
                    value={
                      form.location
                    }
                    onChange={
                      handleChange
                    }
                  />
  
                  <Field
                    id="ctaUsed"
                    label="CTA used"
                    placeholder="e.g. Follow for more"
                    value={
                      form.ctaUsed
                    }
                    onChange={
                      handleChange
                    }
                  />
  
                  <div className="form-field full-width">
  
                    <label className="checkbox-field">
  
                      <input
                        type="checkbox"
                        name="collaboration"
                        checked={
                          form.collaboration
                        }
                        onChange={
                          handleChange
                        }
                      />
  
                      <span className="custom-checkbox">
                        <Check
                          size={12}
                        />
                      </span>
  
                      <span>
                        This was a
                        collaboration
                      </span>
  
                    </label>
  
                  </div>
  
                </div>
  
              </section>
  
            </div>
  
            {/* SIDEBAR */}
  
            <aside className="form-sidebar">
  
              <div className="preview-card">
  
                <span className="preview-eyebrow">
                  LIVE CALCULATION
                </span>
  
                <h3>
                  Engagement rate
                </h3>
  
                <strong>
                  {engagementPreview.toFixed(
                    1
                  )}
                  %
                </strong>
  
                <p>
                  Likes + comments +
                  shares + saves
                  divided by reach.
                </p>
  
              </div>
  
              <div className="form-info-card">
  
                <span>
                  DATA QUALITY
                </span>
  
                <h4>
                  Required fields
                </h4>
  
                <ul>
  
                  <li>
                    <Check size={13} />
                    Published date
                  </li>
  
                  <li>
                    <Check size={13} />
                    Content type
                  </li>
  
                  <li>
                    <Check size={13} />
                    Reach
                  </li>
  
                </ul>
  
              </div>
  
              <div className="form-info-card">
  
                <span>
                  PRIVACY
                </span>
  
                <h4>
                  Stored locally
                </h4>
  
                <p>
                  Your content is saved
                  in this browser using
                  localStorage. Nothing
                  is sent to Instagram
                  or an external API.
                </p>
  
              </div>
  
            </aside>
  
          </div>
  
          {/* ACTIONS */}
  
          <div className="form-actions">
  
            <button
              type="button"
              className="secondary-button"
              onClick={
                handleReset
              }
            >
              Reset
            </button>
  
            <button
              type="submit"
              className="primary-button"
              disabled={
                isSaving
              }
            >
              {isSaving
                ? "Saving..."
                : "Save Content"}
  
              {!isSaving && (
                <Check size={15} />
              )}
  
            </button>
  
          </div>
  
        </form>
  
      </section>
    );
  }
  
  /* =========================================
     FIELD
  ========================================= */
  
  function Field({
    id,
    label,
    type = "text",
    placeholder,
    value,
    onChange,
    error,
    required = false,
  }) {
    return (
      <div className="form-field">
  
        <label
          htmlFor={`field-${id}`}
        >
          {label}
  
          {required && (
            <span>*</span>
          )}
        </label>
  
        <input
          id={`field-${id}`}
          name={id}
          type={type}
          placeholder={
            placeholder
          }
          value={value}
          onChange={onChange}
          aria-invalid={
            Boolean(error)
          }
        />
  
        {error && (
          <small className="field-error">
            {error}
          </small>
        )}
  
      </div>
    );
  }
  
  /* =========================================
     NUMBER FIELD
  ========================================= */
  
  function NumberField({
    id,
    label,
    value,
    onChange,
    error,
    required = false,
  }) {
    return (
      <Field
        id={id}
        label={label}
        type="number"
        placeholder="0"
        value={value}
        onChange={onChange}
        error={error}
        required={required}
      />
    );
  }
  
  export default AddContent;
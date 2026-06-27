"use client";
import { useUploader } from "./useUploader";
import styles from "../../Product/page.module.css";
import NavBar from "../NavBar";
import { highlightMatches } from "../../utils/highlight";
import { Section } from "../Section";
import { useState } from "react";
 
export default function Uploader() {

    const [openSections, setOpenSections] = useState<Record<string, boolean>>({
      summary: true,
      redFlags: true,
      actions: true
    });

    const toggleSection = (key: string) => {
      setOpenSections(prev => ({
        ...prev,
        [key]: !prev[key]
      }))
    };

  const {
    photos,
    setListingText,
    analysis,
    loading,
    error,
    dragging,
    addFiles,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    removePhoto,
    handleSubmit,
    listingText,
    scrollToMatch,
  } = useUploader();

  return (
    <>
      <div className="grain" />

      <NavBar/>

      <div className={styles["layout"]}>

        {/* LEFT — INPUT PANEL */}
        <div className= {`${styles["left-panel"]}`}>
          <div className={`${styles["card"]}`}>
            <form onSubmit={handleSubmit} className={styles["form-stack"]}>

              {/* TEXT INPUT */}
              <div>
                <label className={styles["field-label"]} htmlFor="listing-text">
                  Listing Text
                </label>

                <textarea
                  className="invisible-scrollable"
                  id="listing-text"
                  value={listingText}
                  onChange={(e) => setListingText(e.target.value)}
                  placeholder="Paste the full rental listing here — title, description, contact info..."
                  rows={8}
                />
              </div>

              {/* PHOTO INPUT */}
              <div>
                <label className={styles["field-label"]}>Listing Photos</label>

                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: "none" }}
                  onChange={(e) => addFiles(e.target.files)}
                />

                <div
                  tabIndex={0}
                  className={`${styles["file-zone"]} ${
                    dragging ? styles["drag-active"] : ""
                  }`}
                  onClick={() =>
                    document.getElementById("photo-upload")?.click()
                  }
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {photos.length > 0 ? (
                    <>
                      <div className={`${styles["photo-grid"]} invisible-scrollable`}>
                        {photos.map((photo, i) => (
                          <div className={styles["photo-thumb"]} key={i}>
                            <img
                              src={photo}
                              alt={`Photo ${i + 1}`}
                              loading="lazy"
                              decoding="async"
                              style={{ objectFit: "cover" }}
                            />
                            <button
                              type="button"
                              className={styles["photo-remove"]}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                removePhoto(i);
                              }}
                              aria-label="Remove photo"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className={styles["file-zone-add-more"]}>
                        {dragging ? (
                          <span>Drop to add more</span>
                        ) : (
                          <>
                            + <span>click</span> to add more photos
                          </>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className={styles["file-zone-inner"]}>
                      <div className={styles["drop-icon"]}>
                        {dragging ? "📥" : "🖼️"}
                      </div>

                      {dragging ? (
                        <span>Drop to add photo</span>
                      ) : (
                        <>
                          Copy Image or <span>browse files</span>
                        </>
                      )}

                      <div className={styles["hint"]}>
                        PNG, JPG, WEBP supported
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={styles["btn-analyze"]}
              >
                {loading ? (
                  <span className="btn-loading">
                    <span className="spinner" /> Analyzing…
                  </span>
                ) : (
                  "Run Analysis"
                )}
              </button>
            </form>

            {error && (
              <div className="error-box">
                <div className={"error-title"}>Error</div>
                <div className={"error-msg"}>{error}</div>
              </div>
            )}
          </div>
        </div>
        
        {/* RIGHT — RESULTS PANEL */}
        <div>
          {analysis ? (
            <div className={`${styles["right-panel"]} scrollable`}>
              <div className={`${styles["card"]} fade-in`}>

                {/* HEADER */}
                <div className={styles["results-header"]}>
                  <div className={styles["results-title"]}>Analysis Results</div>

                  <span
                    className={`risk-badge ${
                      analysis.risk_level === "high"
                        ? "risk-high"
                        : analysis.risk_level === "medium"
                        ? "risk-medium"
                        : "risk-low"
                    }`}
                  >
                    {analysis.risk_level} Risk
                  </span>
                </div>

                {/* SCORE METER */}
                <div className={styles["score-row"]}>
                  <div className={styles["score-meter"]}>
                    <div
                      className={`${styles["score-fill"]} ${
                        analysis.scam_score >= 70
                          ? styles["score-fill-high"]
                          : analysis.scam_score >= 40
                          ? styles["score-fill-medium"]
                          : styles["score-fill-low"]
                      }`}
                      style={{ width: `${analysis.scam_score}%` }}
                    />
                  </div>

                  <div
                    className={styles["score-num"]}
                    style={{
                      color:
                        analysis.scam_score >= 70
                          ? "#f87171"
                          : analysis.scam_score >= 40
                          ? "#fbbf24"
                          : "#34d399",
                    }}
                  >
                    {analysis.scam_score}/100
                  </div>
                </div>

                <div className="divider" />

                {/* HIGHLIGHTED LISTING */}
                <Section
                  title="Highlighted Listing"
                  sectionKey="highlighted"
                  isOpen={openSections.highlighted}
                  toggle={toggleSection}
                >
                  <div className={styles["listing-text"]}>
                    {highlightMatches(listingText, analysis.red_flags)}
                  </div>
                </Section>

                {/* SUMMARY */}
                <Section
                  title="Summary"
                  sectionKey="summary"
                  isOpen={openSections.summary}
                  toggle={toggleSection}
                >
                  <p className={styles["explanation-text"]}>
                    {analysis.explanation}
                  </p>
                </Section>

                {/* RED FLAGS */}
                {analysis.red_flags.length > 0 && (
                  <Section
                    title={`Red Flags (${analysis.red_flags.length})`}
                    sectionKey="redFlags"
                    isOpen={openSections.redFlags}
                    toggle={toggleSection}
                  >
                    {analysis.red_flags.map((flag, index) => (
                      <div
                        key={index}
                        className={styles["red-flag-item"]}
                        onClick={() => scrollToMatch(index)}
                      >
                        <div className={styles["flag-type"]}>
                          <span>🚩</span> {flag.type}
                        </div>

                        <div className={styles["flag-match"]}>
                          <strong>Match:</strong> “{flag.match}”
                        </div>

                        {flag.photo_index !== undefined && (
                          <div
                            style={{
                              display: "flex",
                              gap: 8,
                              marginTop: 10,
                            }}
                          >
                            {Array.isArray(flag.photo_index)
                              ? flag.photo_index.map((i) => (
                                  <img
                                    key={i}
                                    src={photos[i]}
                                    loading="lazy"
                                    decoding="async"
                                    style={{
                                      width: 120,
                                      height: 80,
                                      objectFit: "cover",
                                      borderRadius: 8,
                                      border: "1px solid var(--border)",
                                    }}
                                  />
                                ))
                              : (
                                <img
                                  src={photos[flag.photo_index]}
                                  loading="lazy"
                                  decoding="async"
                                  style={{
                                    width: 120,
                                    height: 80,
                                    objectFit: "cover",
                                    borderRadius: 8,
                                    border: "1px solid var(--border)",
                                  }}
                                />
                              )}
                          </div>
                        )}
                      </div>
                    ))}
                  </Section>
                )}

                {/* RECOMMENDED ACTIONS */}
                {analysis.recommended_actions.length > 0 && (
                  <Section
                    title="Recommended Actions"
                    sectionKey="actions"
                    isOpen={openSections.actions}
                    toggle={toggleSection}
                  >
                    <ul className={styles["actions-list"]}>
                      {analysis.recommended_actions.map((action, index) => (
                        <li
                          key={index}
                          dangerouslySetInnerHTML={{ __html: action }}
                        />
                      ))}
                    </ul>
                  </Section>
                )}

              </div> {/* END .card */}
            </div>

          ) : (
            <div className={styles["empty-state"]}>
              <div className={styles["empty-icon"]}>🏠</div>
              <p className={styles["empty-text"]}>
                Paste a rental listing and run analysis to see results here.
              </p>
            </div>
          )}
        </div> {/* END outer wrapper */}
      </div>
    </>
  );
}
'use client';

import { useState } from 'react';
import { highlightMatches } from "./utils/highlight";
import { getRiskColor, getRiskBgColor } from "./utils/riskColors";
import { ScamAnalysis, RedFlag } from "./utils/types/ScamAnalysis";

export default function Home() {
  const [listingText, setListingText] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [analysis, setAnalysis] = useState<ScamAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const images = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (images.length > 0) setPhotos((prev) => [...prev, ...images]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    // Only stop dragging if we've left the drop zone entirely (not just moved over a child element)
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragging(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);

    // Case 1: local files dragged from OS
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
      return;
    }

    // Case 2: image dragged from the web — grab the URL and fetch it
    const url =
      e.dataTransfer.getData('text/uri-list') ||
      e.dataTransfer.getData('text/plain');

    if (url && url.startsWith('http')) {
      try {
        const res = await fetch(url);
        const blob = await res.blob();
        if (blob.type.startsWith('image/')) {
          const ext = blob.type.split('/')[1] || 'jpg';
          const filename = url.split('/').pop()?.split('?')[0] || `image.${ext}`;
          const file = new File([blob], filename, { type: blob.type });
          setPhotos((prev) => [...prev, file]);
        }
      } catch {
        // Cross-origin fetch may fail — silently ignore
      }
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!listingText.trim() && photos.length === 0) {
      setError('Please enter listing text or upload photos');
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const formData = new FormData();
      formData.append("text", listingText);
      photos.forEach((p) => formData.append("photos", p));

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      const responseData = await response.json();

      if (!response.ok) {
        const errorMessage = responseData.error || responseData.details || 'Failed to analyze listing';
        throw new Error(errorMessage);
      }

      setAnalysis(responseData);
    } catch (err) {
      console.error('Error analyzing listing:', err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  const scrollToMatch = (index: number) => {
    const el = document.getElementById(`match-${index}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-amber-400");
      setTimeout(() => el.classList.remove("ring-2", "ring-amber-400"), 1200);
    }
  };

  const scoreColor = analysis
    ? analysis.scam_score >= 70
      ? 'text-red-400'
      : analysis.scam_score >= 40
      ? 'text-amber-400'
      : 'text-emerald-400'
    : 'text-zinc-400';

  const scoreLabel = analysis
    ? analysis.scam_score >= 70
      ? 'HIGH RISK'
      : analysis.scam_score >= 40
      ? 'MEDIUM RISK'
      : 'LOW RISK'
    : '';

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=DM+Mono:ital,wght@0,400;0,500;1,400&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap');

        :root {
          --bg: #0c0c0e;
          --surface: #111114;
          --surface2: #18181d;
          --border: #2a2a33;
          --border-light: #343440;
          --text: #e8e8f0;
          --muted: #6b6b80;
          --accent: #f59e0b;
          --accent-dim: rgba(245,158,11,0.1);
          --red: #f87171;
          --red-dim: rgba(248,113,113,0.08);
          --green: #34d399;
          --green-dim: rgba(52,211,153,0.08);
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          background: var(--bg);
          color: var(--text);
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
        }

        .grain {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          opacity: 0.025;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
          background-repeat: repeat;
          background-size: 128px;
        }

        .layout {
          position: relative;
          z-index: 1;
          max-width: 1100px;
          margin: 0 auto;
          padding: 48px 24px 80px;
          display: grid;
          grid-template-columns: 380px 1fr;
          gap: 32px;
          align-items: start;
        }

        @media (max-width: 800px) {
          .layout { grid-template-columns: 1fr; }
          .sticky-col { position: static !important; }
        }

        .sticky-col { position: sticky; top: 32px; }

        /* WORDMARK */
        .wordmark {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 32px;
        }
        .wordmark-icon {
          width: 36px;
          height: 36px;
          background: var(--accent);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          flex-shrink: 0;
        }
        .wordmark-text {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 15px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text);
          line-height: 1.2;
        }
        .wordmark-sub {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          color: var(--muted);
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        /* CARD */
        .card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 28px;
          transition: border-color 0.2s;
        }

        /* FORM */
        .field-label {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--muted);
          margin-bottom: 8px;
          display: block;
        }

        textarea {
          width: 100%;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 14px 16px;
          color: var(--text);
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          line-height: 1.6;
          resize: none;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        textarea:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-dim);
        }
        textarea::placeholder { color: var(--muted); }

        .file-zone {
          display: block;
          width: 100%;
          background: var(--surface2);
          border: 1px dashed var(--border-light);
          border-radius: 10px;
          padding: 24px 16px;
          cursor: pointer;
          transition: border-color 0.2s, background 0.2s, transform 0.15s;
        }
        .file-zone:hover {
          border-color: var(--accent);
          background: var(--accent-dim);
        }
        .file-zone.drag-active {
          border-color: var(--accent);
          background: var(--accent-dim);
          transform: scale(1.01);
          box-shadow: 0 0 0 3px var(--accent-dim);
        }
        .file-zone input {
          display: none;
        }
        .file-zone-inner {
          text-align: center;
          color: var(--muted);
          font-size: 13px;
          pointer-events: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .file-zone-inner .drop-icon {
          font-size: 24px;
          line-height: 1;
          margin-bottom: 2px;
          transition: transform 0.2s;
        }
        .file-zone.drag-active .drop-icon {
          transform: translateY(-4px) scale(1.15);
        }
        .file-zone-inner span {
          color: var(--accent);
          font-weight: 500;
        }
        .file-zone-inner .hint {
          font-size: 11px;
          font-family: 'DM Mono', monospace;
          letter-spacing: 0.05em;
          opacity: 0.6;
          text-transform: uppercase;
        }

        .photo-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }
        .file-zone-add-more {
          text-align: center;
          padding-top: 10px;
          font-size: 12px;
          color: var(--muted);
          font-family: 'DM Mono', monospace;
          letter-spacing: 0.06em;
          border-top: 1px dashed var(--border-light);
          margin-top: 10px;
        }
        .file-zone-add-more span { color: var(--accent); }
        .photo-thumb {
          border-radius: 8px;
          overflow: hidden;
          aspect-ratio: 4/3;
          background: var(--surface2);
          border: 1px solid var(--border);
          position: relative;
        }
        .photo-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .photo-remove {
          position: absolute;
          top: 5px;
          right: 5px;
          width: 20px;
          height: 20px;
          background: rgba(0,0,0,0.7);
          border: none;
          border-radius: 50%;
          color: #fff;
          font-size: 12px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.15s;
          line-height: 1;
        }
        .photo-thumb:hover .photo-remove {
          opacity: 1;
        }

        .btn-analyze {
          width: 100%;
          padding: 14px;
          background: var(--accent);
          color: #000;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 14px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.15s;
          position: relative;
          overflow: hidden;
        }
        .btn-analyze:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .btn-analyze:active:not(:disabled) { transform: translateY(0); }
        .btn-analyze:disabled { opacity: 0.5; cursor: not-allowed; }

        .btn-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(0,0,0,0.3);
          border-top-color: #000;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .error-box {
          background: var(--red-dim);
          border: 1px solid rgba(248,113,113,0.2);
          border-radius: 10px;
          padding: 14px 16px;
          margin-top: 16px;
        }
        .error-title {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--red);
          margin-bottom: 4px;
        }
        .error-msg { font-size: 13px; color: #fca5a5; }

        /* RESULTS */
        .results-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .results-title {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 22px;
          color: var(--text);
        }

        .risk-badge {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 5px 12px;
          border-radius: 6px;
          flex-shrink: 0;
        }
        .risk-high { background: rgba(248,113,113,0.15); color: #fca5a5; border: 1px solid rgba(248,113,113,0.25); }
        .risk-medium { background: rgba(245,158,11,0.12); color: #fcd34d; border: 1px solid rgba(245,158,11,0.25); }
        .risk-low { background: rgba(52,211,153,0.1); color: #6ee7b7; border: 1px solid rgba(52,211,153,0.2); }

        .score-row {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }

        .score-meter {
          flex: 1;
          height: 6px;
          background: var(--surface2);
          border-radius: 99px;
          overflow: hidden;
        }
        .score-fill {
          height: 100%;
          border-radius: 99px;
          transition: width 1s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .score-fill-high { background: linear-gradient(90deg, #f87171, #dc2626); }
        .score-fill-medium { background: linear-gradient(90deg, #f59e0b, #d97706); }
        .score-fill-low { background: linear-gradient(90deg, #34d399, #059669); }

        .score-num {
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          white-space: nowrap;
        }

        .section-label {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--muted);
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .section-label::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--border);
        }

        .listing-text {
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 18px;
          font-size: 14px;
          line-height: 1.75;
          color: #c4c4d4;
          white-space: pre-wrap;
          max-height: 280px;
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: var(--border) transparent;
        }

        .explanation-text {
          font-size: 14px;
          line-height: 1.75;
          color: #c4c4d4;
        }

        .red-flag-item {
          background: var(--surface2);
          border: 1px solid var(--border);
          border-left: 3px solid rgba(248,113,113,0.5);
          border-radius: 10px;
          padding: 14px 16px;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
          margin-bottom: 8px;
        }
        .red-flag-item:hover {
          background: var(--red-dim);
          border-color: rgba(248,113,113,0.4);
          border-left-color: var(--red);
        }

        .flag-type {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 13px;
          color: #fca5a5;
          margin-bottom: 5px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .flag-match {
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          color: var(--muted);
          font-style: italic;
        }
        .flag-match strong { color: var(--text); font-style: normal; font-weight: 500; }

        .actions-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .actions-list li {
          font-size: 14px;
          color: #c4c4d4;
          padding-left: 20px;
          position: relative;
          line-height: 1.6;
        }
        .actions-list li::before {
          content: '→';
          position: absolute;
          left: 0;
          color: var(--accent);
          font-family: 'DM Mono', monospace;
        }

        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          color: var(--muted);
          text-align: center;
          gap: 16px;
        }
        .empty-icon {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          border: 1px dashed var(--border-light);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          opacity: 0.5;
        }
        .empty-text {
          font-size: 14px;
          max-width: 220px;
          line-height: 1.6;
        }

        .divider { height: 1px; background: var(--border); margin: 20px 0; }
        .form-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .fade-in {
          animation: fadeUp 0.4s ease both;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="grain" />

      <div className="layout">

        {/* LEFT — INPUT PANEL */}
        <div className="sticky-col">
          <div className="wordmark">
            <div className="wordmark-icon">🔍</div>
            <div>
              <div className="wordmark-text">ScamGuard</div>
              <div className="wordmark-sub">Rental Scam Detector</div>
            </div>
          </div>

          <div className="card">
            <form onSubmit={handleSubmit} className="form-stack">

              {/* TEXT INPUT */}
              <div>
                <label className="field-label" htmlFor="listing-text">Listing Text</label>
                <textarea
                  id="listing-text"
                  value={listingText}
                  onChange={(e) => setListingText(e.target.value)}
                  placeholder="Paste the full rental listing here — title, description, contact info..."
                  rows={9}
                />
              </div>

              {/* PHOTO INPUT */}
              <div>
                <label className="field-label">Listing Photos</label>
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => addFiles(e.target.files)}
                />
                <div
                  className={`file-zone${dragging ? ' drag-active' : ''}`}
                  onClick={() => document.getElementById('photo-upload')?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >

                  {photos.length > 0 ? (
                    <>
                      <div className="photo-grid">
                        {photos.map((photo, i) => (
                          <div className="photo-thumb" key={i}>
                            <img src={URL.createObjectURL(photo)} alt={`Photo ${i + 1}`} />
                            <button
                              type="button"
                              className="photo-remove"
                              onClick={(e) => { e.preventDefault(); e.stopPropagation(); removePhoto(i); }}
                              aria-label="Remove photo"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="file-zone-add-more">
                        {dragging ? <span>Drop to add more</span> : <>+ <span>click or drop</span> to add more photos</>}
                      </div>
                    </>
                  ) : (
                    <div className="file-zone-inner">
                      <div className="drop-icon">{dragging ? '📥' : '🖼️'}</div>
                      {dragging
                        ? <span>Drop to add photos</span>
                        : <>Drag & drop photos or <span>browse files</span></>
                      }
                      <div className="hint">PNG, JPG, WEBP supported</div>
                    </div>
                  )}
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-analyze">
                {loading
                  ? <span className="btn-loading"><span className="spinner" /> Analyzing…</span>
                  : 'Run Analysis'
                }
              </button>
            </form>

            {error && (
              <div className="error-box">
                <div className="error-title">Error</div>
                <div className="error-msg">{error}</div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — RESULTS PANEL */}
        <div>
          {analysis ? (
            <div className="card fade-in">

              {/* HEADER */}
              <div className="results-header">
                <div className="results-title">Analysis Results</div>
                <span className={`risk-badge ${
                  analysis.risk_level === 'high' ? 'risk-high'
                  : analysis.risk_level === 'medium' ? 'risk-medium'
                  : 'risk-low'
                }`}>
                  {analysis.risk_level} Risk
                </span>
              </div>

              {/* SCORE METER */}
              <div className="score-row">
                <div className="score-meter">
                  <div
                    className={`score-fill ${
                      analysis.scam_score >= 70 ? 'score-fill-high'
                      : analysis.scam_score >= 40 ? 'score-fill-medium'
                      : 'score-fill-low'
                    }`}
                    style={{ width: `${analysis.scam_score}%` }}
                  />
                </div>
                <div className={`score-num ${
                  analysis.scam_score >= 70 ? 'text-red-400'
                  : analysis.scam_score >= 40 ? 'text-amber-400'
                  : 'text-emerald-400'
                }`} style={{
                  color: analysis.scam_score >= 70 ? '#f87171'
                    : analysis.scam_score >= 40 ? '#fbbf24'
                    : '#34d399'
                }}>
                  {analysis.scam_score}/100
                </div>
              </div>

              <div className="divider" />

              {/* HIGHLIGHTED LISTING */}
              <div style={{ marginBottom: 24 }}>
                <div className="section-label">Listing Text</div>
                <div className="listing-text">
                  {highlightMatches(listingText, analysis.red_flags)}
                </div>
              </div>

              {/* EXPLANATION */}
              <div style={{ marginBottom: 24 }}>
                <div className="section-label">Summary</div>
                <p className="explanation-text">{analysis.explanation}</p>
              </div>

              {/* RED FLAGS */}
              {analysis.red_flags.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <div className="section-label">Red Flags ({analysis.red_flags.length})</div>

                  {analysis.red_flags.map((flag: RedFlag, index: number) => (
                    <div
                      key={index}
                      className="red-flag-item"
                      onClick={() => scrollToMatch(index)}
                    >
                      <div className="flag-type">
                        <span>🚩</span> {flag.type}
                      </div>
                      <div className="flag-match">
                        <strong>Match:</strong> "{flag.match}"
                      </div>

                      {flag.photo_index !== undefined && (
                        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                          {Array.isArray(flag.photo_index)
                            ? flag.photo_index.map((i) => (
                                <img
                                  key={i}
                                  src={URL.createObjectURL(photos[i])}
                                  style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
                                />
                              ))
                            : (
                                <img
                                  src={URL.createObjectURL(photos[flag.photo_index])}
                                  style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
                                />
                              )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* RECOMMENDED ACTIONS */}
              {analysis.recommended_actions.length > 0 && (
                <div>
                  <div className="section-label">Recommended Actions</div>
                  <ul className="actions-list">
                    {analysis.recommended_actions.map((action: string, index: number) => (
                      <li key={index} dangerouslySetInnerHTML={{ __html: action }} />
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🏠</div>
              <p className="empty-text">
                Paste a rental listing and run analysis to see results here.
              </p>
            </div>
          )}
        </div>

      </div>
    </>
  );
}
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import Sidebar from '../components/Sidebar/Sidebar';
import { ArrowLeft, Sliders, Flame, Search, ExternalLink, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

export default function Practice() {
  const navigate = useNavigate();
  const { userInfo, globalTarget, categoryStats, recommendations } = useUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tagQuery, setTagQuery] = useState('');
  const [expandedTags, setExpandedTags] = useState({});

  // Session boundary validation
  if (!userInfo || !globalTarget) {
    return (
      <div className="practice-empty-container animate-fade-in">
        <div className="empty-error-card glass-panel">
          <AlertTriangle size={36} className="alert-icon" />
          <h2>No Session Active</h2>
          <p>Please search for a Codeforces handle on the home page first to access practice questions.</p>
          <Link to="/" className="btn-primary">
            <ArrowLeft size={16} />
            <span>Go to Search</span>
          </Link>
        </div>
        <style>{`
          .practice-empty-container {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: calc(100vh - 120px);
            padding: 20px;
          }
          .empty-error-card {
            max-width: 450px;
            padding: 32px;
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
          }
          .alert-icon {
            color: var(--accent-orange);
          }
          .empty-error-card p {
            color: var(--text-secondary);
            font-size: 0.95rem;
            line-height: 1.5;
          }
        `}</style>
      </div>
    );
  }

  // Toggle category list expansion
  const toggleExpandTag = (tag) => {
    setExpandedTags(prev => ({
      ...prev,
      [tag]: !prev[tag]
    }));
  };

  // Filter recommendations based on search input
  const filteredTags = Object.keys(recommendations).filter(tag =>
    tag.toLowerCase().includes(tagQuery.toLowerCase())
  );

  return (
    <div className="practice-page-container animate-fade-in">

      {/* Header Panel */}
      <div className="practice-header-bar">
        <div className="header-left">
          <button onClick={() => navigate('/')} className="btn-secondary btn-back">
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
          <div className="practice-title-group">
            <h2>📚 Practice Problems</h2>
            <p className="subtitle">Curated recommendations for <span className="highlight">{userInfo.handle}</span></p>
          </div>
        </div>

        <button onClick={() => setSidebarOpen(true)} className="btn-primary btn-progress-toggle">
          <Sliders size={16} />
          <span>Track Progress</span>
        </button>
      </div>

      {/* Filter and Search Box */}
      <div className="filter-search-container glass-panel">
        <Search className="filter-search-icon" size={18} />
        <input
          type="text"
          placeholder="Filter topics (e.g. dp, greedy, math, graphs)..."
          className="cf-input filter-search-input"
          value={tagQuery}
          onChange={(e) => setTagQuery(e.target.value)}
        />
      </div>

      {/* Main Problems Stream */}
      <div className="problems-stream">
        {filteredTags.length > 0 ? (
          filteredTags.sort().map((tag) => {
            const stats = categoryStats[tag];
            const isUpgraded = stats?.isUpgraded;
            const activeRating = stats ? stats.displayRating : globalTarget.finalTarget;
            const problems = recommendations[tag] || [];

            // Slice problems to limit count for tidy visualization
            const defaultLimit = 6;
            const isExpanded = expandedTags[tag];
            const displayedProblems = isExpanded ? problems : problems.slice(0, defaultLimit);

            return (
              <div key={tag} className="tag-group glass-panel">

                {/* Category Header */}
                <div className="tag-group-header">
                  <div className="tag-group-title-group">
                    <h3 className="tag-name">{tag}</h3>
                    <span className="tag-rating-badge">
                      Rating: <strong>{activeRating}</strong>
                    </span>
                    {isUpgraded && (
                      <span className="tag-upgrade-flame" title="Upgraded target! User solved > 40% in this category.">
                        <Flame size={14} fill="currentColor" />
                        <span>🔥 UPGRADED</span>
                      </span>
                    )}
                  </div>
                  <span className="tag-stats-pill">
                    {stats ? `${stats.solvedCount} / ${stats.totalCount} Solved` : '0/0 Solved'}
                  </span>
                </div>

                {/* Problems Grid */}
                {problems.length > 0 ? (
                  <>
                    <div className="problems-grid">
                      {displayedProblems.map((prob) => (
                        <div key={`${prob.contestId}-${prob.index}`} className="problem-card">
                          <div className="problem-card-body">
                            <h4 className="problem-title">{prob.name}</h4>
                            <span className="problem-code">{prob.contestId}{prob.index}</span>
                            <div className="problem-tags-row">
                              {prob.tags.slice(0, 3).map(t => (
                                <span key={t} className="prob-tag">{t}</span>
                              ))}
                            </div>
                          </div>

                          <div className="problem-card-footer">
                            <span className="problem-rating">Rating: {prob.rating}</span>
                            <a
                              href={prob.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-solve-link"
                            >
                              <span>Solve</span>
                              <ExternalLink size={12} />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* View More Controller */}
                    {problems.length > defaultLimit && (
                      <button
                        onClick={() => toggleExpandTag(tag)}
                        className="btn-toggle-expand"
                      >
                        {isExpanded ? (
                          <>
                            <span>Show Less</span>
                            <ChevronUp size={16} />
                          </>
                        ) : (
                          <>
                            <span>View All Recommendations ({problems.length})</span>
                            <ChevronDown size={16} />
                          </>
                        )}
                      </button>
                    )}
                  </>
                ) : (
                  <p className="no-problems-msg">No unsolved problems found at rating {activeRating}.</p>
                )}

              </div>
            );
          })
        ) : (
          <div className="no-filtered-tags-card glass-panel">
            <AlertTriangle size={32} className="no-tags-icon" />
            <p>No categories matching "{tagQuery}" found at this level.</p>
          </div>
        )}
      </div>

      {/* Sidebar Drawer */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <style>{`
        .practice-page-container {
          padding: 30px 20px;
          max-width: 1000px;
          margin: 0 auto;
          min-height: calc(100vh - 120px);
        }

        .practice-header-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 30px;
          gap: 16px;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .btn-back {
          padding: 8px 16px;
          font-size: 0.9rem;
          height: 38px;
        }

        .practice-title-group {
          text-align: left;
        }

        .practice-title-group h2 {
          font-size: 1.6rem;
          color: #fff;
        }

        .practice-title-group .subtitle {
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .practice-title-group .highlight {
          color: var(--accent-purple);
          font-family: var(--font-mono);
          font-weight: 600;
        }

        .btn-progress-toggle {
          height: 38px;
          padding: 8px 16px;
          font-size: 0.9rem;
          background: linear-gradient(135deg, var(--accent-purple), #7c3aed);
          box-shadow: 0 4px 10px rgba(124, 58, 237, 0.2);
        }

        .filter-search-container {
          position: relative;
          display: flex;
          align-items: center;
          margin-bottom: 30px;
          padding: 0;
          border-radius: 10px;
        }

        .filter-search-icon {
          position: absolute;
          left: 16px;
          color: var(--text-muted);
        }

        .filter-search-input {
          width: 100%;
          padding: 12px 12px 12px 48px;
          background: rgba(14, 18, 27, 0.4);
          border: none;
          font-size: 0.95rem;
          border-radius: 10px;
        }

        .filter-search-input:focus {
          box-shadow: 0 0 15px rgba(139, 92, 246, 0.15);
          background: rgba(14, 18, 27, 0.6);
        }

        .problems-stream {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .tag-group {
          padding: 24px;
          background: rgba(14, 18, 27, 0.4);
          border-color: rgba(255, 255, 255, 0.05);
          display: flex;
          flex-direction: column;
          gap: 20px;
          text-align: left;
        }

        .tag-group-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--border-color);
          flex-wrap: wrap;
          gap: 12px;
        }

        .tag-group-title-group {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .tag-name {
          font-size: 1.25rem;
          color: #fff;
          text-transform: capitalize;
          font-weight: 700;
        }

        .tag-rating-badge {
          background: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 0.75rem;
          color: var(--text-secondary);
          font-family: var(--font-mono);
        }

        .tag-upgrade-flame {
          background: rgba(249, 115, 22, 0.1);
          color: var(--accent-orange);
          border: 1px solid rgba(249, 115, 22, 0.25);
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 0.7rem;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .tag-stats-pill {
          font-size: 0.8rem;
          color: var(--text-muted);
          background: rgba(255, 255, 255, 0.02);
          padding: 4px 10px;
          border-radius: 9999px;
          border: 1px dashed rgba(255, 255, 255, 0.06);
          font-weight: 500;
        }

        .problems-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .problem-card {
          background: rgba(8, 11, 17, 0.3);
          border: 1px solid var(--border-color);
          border-radius: 10px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: 160px;
          transition: all 0.2s ease;
        }

        .problem-card:hover {
          background: rgba(8, 11, 17, 0.5);
          border-color: rgba(255, 255, 255, 0.12);
          transform: translateY(-2px);
        }

        .problem-title {
          font-size: 0.95rem;
          font-weight: 600;
          color: #fff;
          line-height: 1.3;
          margin-bottom: 6px;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .problem-code {
          font-family: var(--font-mono);
          font-size: 0.75rem;
          color: var(--text-muted);
          display: block;
          margin-bottom: 10px;
        }

        .problem-tags-row {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }

        .prob-tag {
          font-size: 0.65rem;
          background: var(--bg-tertiary);
          color: var(--text-secondary);
          padding: 2px 6px;
          border-radius: 4px;
          text-transform: capitalize;
        }

        .problem-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 12px;
          border-top: 1px solid rgba(255, 255, 255, 0.03);
          padding-top: 10px;
        }

        .problem-rating {
          font-size: 0.75rem;
          font-family: var(--font-mono);
          color: var(--text-secondary);
          font-weight: 500;
        }

        .btn-solve-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: rgba(96, 165, 250, 0.08);
          color: #93c5fd;
          border: 1px solid rgba(96, 165, 250, 0.2);
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.75rem;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .btn-solve-link:hover {
          background: rgba(96, 165, 250, 0.2);
          border-color: #60a5fa;
          color: #fff;
        }

        .btn-toggle-expand {
          align-self: center;
          background: transparent;
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 8px 20px;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s ease;
          margin-top: 10px;
        }

        .btn-toggle-expand:hover {
          background: var(--bg-tertiary);
          color: #fff;
          border-color: var(--accent-purple);
        }

        .no-problems-msg {
          font-size: 0.9rem;
          color: var(--text-muted);
          padding: 10px 0;
        }

        .no-filtered-tags-card {
          padding: 40px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .no-tags-icon {
          color: var(--text-muted);
        }

        .no-filtered-tags-card p {
          color: var(--text-secondary);
          font-size: 0.95rem;
        }

        @media (max-width: 900px) {
          .problems-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 600px) {
          .problems-grid {
            grid-template-columns: 1fr;
          }
          .practice-header-bar {
            flex-direction: column;
            align-items: flex-start;
          }
          .btn-progress-toggle {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

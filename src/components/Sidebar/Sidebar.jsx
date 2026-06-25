import React, { useRef, useEffect } from 'react';
import { useUser } from '../../context/UserContext';
import { X, Flame, BarChart2, ShieldAlert } from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { globalTarget, categoryStats, submissions, solvedProblems } = useUser();
  const sidebarRef = useRef();

  // Close sidebar on pressing Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!globalTarget) return null;

  const targetRating = globalTarget.finalTarget;

  // Calculate overall stats at final target rating
  // Let's count how many problems at targetRating are solved.
  // Wait, in UserContext we have solvedProblems (Set of contestId-index) and categoryStats (which aggregates tag stats at finalTarget).
  // But wait, what is the global total available at finalTarget?
  // Let's count it or retrieve it from globalTarget if finalTarget === baseTarget.
  // If finalTarget is baseTarget + 100, we should recalculate the solved/total at finalTarget.
  // Let's do that cleanly.
  
  // We can sum up total unique problems at targetRating from categoryStats or count them.
  // Wait, the total number of problems at targetRating in the entire problemset is more accurate than summing tags (since tags overlap).
  // But we can easily compute the global progress by checking the submissions/problems.
  // Since we don't have the raw problem list here, we can pass a precalculated overall progress from UserContext, or calculate it.
  // Wait, we can sum up stats from categoryStats? No, tags overlap so a problem can be counted multiple times.
  // Let's look at how we can get the total number of problems at targetRating.
  // Actually, we can pass it from the parent or compute it in UserContext.
  // Let's see: in UserContext, we can add globalTargetStats at finalTarget.
  // Let's check how we computed globalTarget in UserContext:
  // "targetRatingInfo = calculateTargetRating(info.rating, solvedSet, problemsetData.problems)"
  // Wait, calculateTargetRating calculates solvedAtBase / totalAtBase.
  // Let's see if we can compute solvedAtFinal / totalAtFinal:
  // If globalTarget.isUpgraded is true, then targetRating is baseTarget + 100.
  // Let's compute overall stats at targetRating. Since we want to show this in the sidebar, let's write a simple helper.
  // Wait! In UserContext, we can calculate overall stats at targetRating. Let's look at the context state:
  // We have submissions and solvedProblems. We don't have the entire problemset in the context state, but wait!
  // Did we store problemset? No, but wait, we can store it or we can calculate it during the context fetch!
  // Wait, let's check UserContext: we fetch problemset in fetchUserData:
  // "const [contestHistory, userStatus, problemsetData] = await Promise.all([...])"
  // Yes! The problemsetData.problems is available there.
  // Let's see if we can calculate the stats at finalTarget and store it in globalTarget!
  // Let's inspect what is currently in globalTarget:
  // `{ baseTarget, finalTarget, solvedAtBase, totalAtBase, ratio, isUpgraded }`
  // Wait! If `isUpgraded` is true, then `finalTarget` is `baseTarget + 100`.
  // What are the solved/total counts at `finalTarget`?
  // Let's check if we can calculate them in `ratingUtils.js` or `UserContext.jsx` and add them to `globalTarget`.
  // That would be extremely clean!
  // Let's do a quick update to `ratingUtils.js` to also return `solvedAtFinal` and `totalAtFinal` inside the `calculateTargetRating` function.
  // Yes! That's super clean and robust. Let's look at `ratingUtils.js` first.
  // Let's check `calculateTargetRating` in `ratingUtils.js`. It takes:
  // `calculateTargetRating(userRating, solvedSet, problems)`
  // Wait, inside it, we can calculate:
  // 1. `baseTarget`
  // 2. `problemsAtBase`, `totalAtBase`, `solvedAtBase`, `ratio`, `isUpgraded`
  // 3. `finalTarget = isUpgraded ? baseTarget + 100 : baseTarget`
  // 4. `problemsAtFinal`, `totalAtFinal`, `solvedAtFinal`
  // Let's modify `ratingUtils.js` to calculate these!
  // Let's double check.

  return (
    <>
      {/* Sidebar Backdrop Overlay */}
      {isOpen && (
        <div className="sidebar-backdrop" onClick={onClose}></div>
      )}

      {/* Sidebar Drawer */}
      <div ref={sidebarRef} className={`sidebar-drawer glass-panel ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-title-group">
            <BarChart2 className="sidebar-icon" size={20} />
            <h2>Progress Tracker</h2>
          </div>
          <button className="sidebar-close-btn" onClick={onClose} title="Close Panel">
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-body">
          
          {/* Target Rating Section */}
          <div className="sidebar-section">
            <h3 className="section-title">Current Level</h3>
            <div className="target-level-card">
              <span className="target-label">Target Rating</span>
              <span className="target-value text-glow">{targetRating}</span>
              {globalTarget.isUpgraded && (
                <span className="upgrade-badge">
                  <Flame size={12} fill="currentColor" /> Upgraded
                </span>
              )}
            </div>
          </div>

          {/* Global Progress Section */}
          <div className="sidebar-section">
            <h3 className="section-title">Global Progress</h3>
            <div className="progress-item">
              <div className="progress-label-row">
                <span>All Problems at {targetRating}</span>
                <span className="progress-count">
                  {globalTarget.isUpgraded ? (
                    // We will compute or display these
                    `${globalTarget.solvedAtFinal ?? 0} / ${globalTarget.totalAtFinal ?? 0}`
                  ) : (
                    `${globalTarget.solvedAtBase} / ${globalTarget.totalAtBase}`
                  )}
                </span>
              </div>
              <div className="progress-bar-bg">
                <div 
                  className="progress-bar-fill global-fill"
                  style={{ 
                    width: `${
                      globalTarget.isUpgraded 
                        ? ((globalTarget.solvedAtFinal ?? 0) / (globalTarget.totalAtFinal || 1)) * 100 
                        : (globalTarget.solvedAtBase / (globalTarget.totalAtBase || 1)) * 100
                    }%` 
                  }}
                ></div>
              </div>
              <div className="progress-percentage">
                {Math.round(
                  (globalTarget.isUpgraded 
                    ? (globalTarget.solvedAtFinal ?? 0) / (globalTarget.totalAtFinal || 1) 
                    : globalTarget.solvedAtBase / (globalTarget.totalAtBase || 1)) * 100
                )}% Solved
              </div>
            </div>
          </div>

          {/* Category-wise Progress Section */}
          <div className="sidebar-section">
            <h3 className="section-title">Category Progress</h3>
            <div className="category-list">
              {Object.keys(categoryStats).length === 0 ? (
                <p className="no-data-msg">No problems found at target rating.</p>
              ) : (
                Object.values(categoryStats)
                  .sort((a, b) => b.solvedCount - a.solvedCount || b.ratio - a.ratio)
                  .map((stats) => {
                    const pct = Math.round(stats.ratio * 100);
                    return (
                      <div key={stats.tag} className="category-progress-card">
                        <div className="category-progress-header">
                          <span className="category-name">{stats.tag}</span>
                          <div className="category-meta">
                            {stats.isUpgraded && (
                              <span className="category-upgrade-badge" title="Category upgraded to target + 100!">
                                <Flame size={12} fill="currentColor" />
                                <span>🔥</span>
                              </span>
                            )}
                            <span className="category-counts">
                              {stats.solvedCount}/{stats.totalCount}
                            </span>
                          </div>
                        </div>
                        <div className="progress-bar-bg">
                          <div 
                            className={`progress-bar-fill ${stats.isUpgraded ? 'upgraded-fill' : 'normal-fill'}`}
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                        <div className="category-footer">
                          <span>Target: <strong>{stats.displayRating}</strong></span>
                          <span>{pct}%</span>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>

        </div>
      </div>

      <style>{`
        .sidebar-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          z-index: 999;
          animation: fadeIn 0.25s ease-out;
        }

        .sidebar-drawer {
          position: fixed;
          top: 0;
          right: 0;
          width: 380px;
          height: 100vh;
          max-width: 100vw;
          z-index: 1000;
          border-radius: 0;
          border-left: 1px solid var(--border-color);
          border-top: none;
          border-bottom: none;
          border-right: none;
          display: flex;
          flex-direction: column;
          box-shadow: -10px 0 30px rgba(0, 0, 0, 0.5);
          transform: translateX(100%);
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .sidebar-drawer.open {
          transform: translateX(0);
        }

        .sidebar-header {
          padding: 24px;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .sidebar-title-group {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .sidebar-icon {
          color: var(--accent-purple);
        }

        .sidebar-close-btn {
          background: transparent;
          color: var(--text-secondary);
          border: none;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sidebar-close-btn:hover {
          background: rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
        }

        .sidebar-body {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .sidebar-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .section-title {
          font-size: 0.85rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 700;
        }

        .target-level-card {
          background: rgba(139, 92, 246, 0.05);
          border: 1px solid rgba(139, 92, 246, 0.2);
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          gap: 4px;
        }

        .target-label {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .target-value {
          font-family: var(--font-mono);
          font-size: 2.2rem;
          font-weight: 800;
          color: #a78bfa;
        }

        .upgrade-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          font-size: 0.65rem;
          color: var(--accent-orange);
          background: rgba(249, 115, 22, 0.15);
          border: 1px solid rgba(249, 115, 22, 0.3);
          border-radius: 4px;
          padding: 2px 6px;
          display: flex;
          align-items: center;
          gap: 4px;
          text-transform: uppercase;
          font-weight: 700;
        }

        .progress-item {
          background: rgba(8, 11, 17, 0.4);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .progress-label-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
        }

        .progress-count {
          font-family: var(--font-mono);
          font-weight: 600;
          color: var(--text-secondary);
        }

        .progress-bar-bg {
          height: 8px;
          background: var(--bg-tertiary);
          border-radius: 9999px;
          overflow: hidden;
          width: 100%;
        }

        .progress-bar-fill {
          height: 100%;
          border-radius: 9999px;
          transition: width 0.4s ease-out;
        }

        .global-fill {
          background: linear-gradient(90deg, var(--accent-purple), var(--accent-blue));
        }

        .normal-fill {
          background: var(--accent-blue);
        }

        .upgraded-fill {
          background: linear-gradient(90deg, var(--accent-orange), var(--accent-red));
        }

        .progress-percentage {
          font-size: 0.8rem;
          color: var(--text-muted);
          text-align: right;
        }

        .category-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .category-progress-card {
          background: rgba(8, 11, 17, 0.2);
          border: 1px solid var(--border-color);
          border-radius: 10px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          transition: all 0.2s ease;
        }

        .category-progress-card:hover {
          border-color: rgba(255, 255, 255, 0.12);
          background: rgba(8, 11, 17, 0.4);
        }

        .category-progress-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .category-name {
          font-size: 0.9rem;
          font-weight: 600;
          text-transform: capitalize;
        }

        .category-meta {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .category-upgrade-badge {
          color: var(--accent-orange);
          display: flex;
          align-items: center;
          gap: 2px;
          font-size: 0.8rem;
        }

        .category-counts {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .category-footer {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .no-data-msg {
          font-size: 0.9rem;
          color: var(--text-muted);
          text-align: center;
          padding: 20px 0;
        }
      `}</style>
    </>
  );
}

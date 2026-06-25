import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { ArrowLeft, ExternalLink, Trophy, TrendingUp, AlertTriangle } from 'lucide-react';

const Sparkline = ({ data }) => {
  if (!data || data.length === 0) return null;

  const ratings = data.map(c => c.newRating);
  const maxRating = Math.max(...ratings);
  const minRating = Math.min(...ratings);
  
  const padding = 15;
  const svgWidth = 800;
  const svgHeight = 160;

  const points = data.map((c, index) => {
    const x = data.length > 1 
      ? (index / (data.length - 1)) * (svgWidth - padding * 2) + padding 
      : svgWidth / 2;
    
    const yRange = maxRating - minRating;
    const y = yRange > 0
      ? svgHeight - ((c.newRating - minRating) / yRange) * (svgHeight - padding * 2) - padding
      : svgHeight / 2;
    
    return { x, y, rating: c.newRating, contestName: c.contestName };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${svgHeight} L ${points[0].x} ${svgHeight} Z`
    : '';

  return (
    <div className="sparkline-container glass-panel animate-fade-in">
      <div className="sparkline-header">
        <h4 className="sparkline-title">Rating Trajectory</h4>
        <span className="sparkline-range">Min: {minRating} | Max: {maxRating}</span>
      </div>
      <div className="sparkline-svg-wrapper">
        <svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          
          <line x1={padding} y1={padding} x2={svgWidth - padding} y2={padding} stroke="rgba(255,255,255,0.05)" strokeDasharray="4" />
          <line x1={padding} y1={svgHeight / 2} x2={svgWidth - padding} y2={svgHeight / 2} stroke="rgba(255,255,255,0.05)" strokeDasharray="4" />
          <line x1={padding} y1={svgHeight - padding} x2={svgWidth - padding} y2={svgHeight - padding} stroke="rgba(255,255,255,0.05)" strokeDasharray="4" />

          <path d={areaPath} fill="url(#area-grad)" />
          <path d={linePath} fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {points.map((p, i) => {
            const isCriticalPoint = i === 0 || i === points.length - 1 || p.rating === maxRating || p.rating === minRating;
            if (!isCriticalPoint && points.length > 25 && i % Math.floor(points.length / 8) !== 0) return null;

            return (
              <g key={i} className="sparkline-dot-group">
                <circle cx={p.x} cy={p.y} r="4.5" fill="#60a5fa" stroke="#080b11" strokeWidth="1.5" />
                <title>{`Rating: ${p.rating}\n${p.contestName}`}</title>
              </g>
            );
          })}
        </svg>
      </div>
      <style>{`
        .sparkline-container {
          padding: 20px;
          margin-bottom: 30px;
          background: rgba(14, 18, 27, 0.4);
          border-color: rgba(139, 92, 246, 0.15);
        }
        .sparkline-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 16px;
          font-size: 0.85rem;
        }
        .sparkline-title {
          font-weight: 700;
          color: #fff;
          font-size: 0.95rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .sparkline-range {
          color: var(--text-secondary);
          font-family: var(--font-mono);
        }
        .sparkline-svg-wrapper {
          position: relative;
          width: 100%;
        }
        .sparkline-dot-group {
          cursor: pointer;
        }
        .sparkline-dot-group circle {
          transition: all 0.15s ease;
        }
        .sparkline-dot-group:hover circle {
          r: 6.5;
          fill: #f59e0b;
        }
      `}</style>
    </div>
  );
};

export default function Contests() {
  const navigate = useNavigate();
  const { userInfo, contests } = useUser();

  // If no user is searched, prevent empty page rendering
  if (!userInfo) {
    return (
      <div className="contests-empty-container animate-fade-in">
        <div className="empty-error-card glass-panel">
          <AlertTriangle size={36} className="alert-icon" />
          <h2>No Session Active</h2>
          <p>Please enter a Codeforces handle on the home page first to view contest statistics.</p>
          <Link to="/" className="btn-primary">
            <ArrowLeft size={16} />
            <span>Go to Search</span>
          </Link>
        </div>
        <style>{`
          .contests-empty-container {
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

  // Sort contests by actual rank time descending (most recent first)
  const sortedContests = [...contests].reverse();

  return (
    <div className="contests-page-container animate-fade-in">
      <div className="contests-header-bar">
        <button onClick={() => navigate('/')} className="btn-secondary btn-back">
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
        <div className="contests-title-group">
          <h2>🏆 Contest History</h2>
          <p className="subtitle">Rated history for <span className="highlight">{userInfo.handle}</span></p>
        </div>
      </div>

      {contests.length > 0 ? (
        <>
          {/* Sparkline Graph */}
          <Sparkline data={contests} />

          {/* Contests Log Table */}
          <div className="cf-table-container glass-panel">
            <table className="cf-table">
              <thead>
                <tr>
                  <th>Contest Name</th>
                  <th>Rank</th>
                  <th>Rating Change</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedContests.map((c) => {
                  const diff = c.newRating - c.oldRating;
                  const isGain = diff >= 0;
                  return (
                    <tr key={c.contestId}>
                      <td className="contest-name-cell">{c.contestName}</td>
                      <td className="font-mono-cell">{c.rank}</td>
                      <td>
                        <span className={`rating-change-value ${isGain ? 'change-gain' : 'change-loss'}`}>
                          {c.oldRating} → {c.newRating}
                          <span className="change-indicator">
                            ({isGain ? `+${diff}` : diff})
                          </span>
                        </span>
                      </td>
                      <td>
                        <a
                          href={`https://codeforces.com/contest/${c.contestId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-access-contest"
                        >
                          <span>Access</span>
                          <ExternalLink size={12} />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="no-contests-card glass-panel">
          <Trophy size={48} className="no-contests-icon" />
          <h3>No Rated Contests</h3>
          <p>This handle hasn't participated in any rated Codeforces contests yet.</p>
        </div>
      )}

      <style>{`
        .contests-page-container {
          padding: 30px 20px;
          max-width: 1000px;
          margin: 0 auto;
          min-height: calc(100vh - 120px);
        }

        .contests-header-bar {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 30px;
        }

        .btn-back {
          padding: 8px 16px;
          font-size: 0.9rem;
          height: 38px;
        }

        .contests-title-group {
          text-align: left;
        }

        .contests-title-group h2 {
          font-size: 1.6rem;
          color: #fff;
        }

        .contests-title-group .subtitle {
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .contests-title-group .highlight {
          color: var(--accent-purple);
          font-family: var(--font-mono);
          font-weight: 600;
        }

        .contest-name-cell {
          font-weight: 500;
          line-height: 1.4;
          max-width: 400px;
        }

        .font-mono-cell {
          font-family: var(--font-mono);
          color: var(--text-secondary);
        }

        .rating-change-value {
          font-family: var(--font-mono);
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .change-gain {
          color: var(--accent-green);
        }

        .change-loss {
          color: var(--accent-red);
        }

        .change-indicator {
          font-size: 0.8rem;
          opacity: 0.85;
          font-weight: 400;
        }

        .btn-access-contest {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 0.8rem;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .btn-access-contest:hover {
          background: var(--bg-tertiary);
          color: #fff;
          border-color: var(--accent-purple);
        }

        .no-contests-card {
          padding: 48px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          background: rgba(14, 18, 27, 0.4);
        }

        .no-contests-icon {
          color: var(--text-muted);
        }

        .no-contests-card p {
          color: var(--text-secondary);
          font-size: 0.95rem;
        }
      `}</style>
    </div>
  );
}

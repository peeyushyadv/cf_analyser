import React from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import SearchBar from '../components/SearchBar/SearchBar';
import ProfileCard from '../components/ProfileCard/ProfileCard';
import { BookOpen, Trophy, Terminal, Award } from 'lucide-react';

export default function Home() {
  const { userInfo, fetchUserData, loading } = useUser();

  const handleSuggestionClick = (suggestedHandle) => {
    if (!loading) {
      fetchUserData(suggestedHandle);
    }
  };

  const suggestions = ['tourist', 'Um_nik', 'MikeMirzayanov', 'Benq'];

  return (
    <div className="home-container animate-fade-in">
      
      {/* Search & Welcome Section */}
      <div className="home-hero-section">
        {!userInfo && (
          <div className="welcome-box glass-panel">
            <div className="terminal-header">
              <Terminal size={16} className="terminal-icon" />
              <span>bash - code-daily-analyser --start</span>
            </div>
            <div className="terminal-body">
              <h2 className="welcome-title text-glow">Analyse. Practice. Level Up.</h2>
              <p className="welcome-desc">
                Track your Codeforces statistics, review your performance in rated contests, and solve curated practice problems dynamically tailored to your skill level.
              </p>
            </div>
          </div>
        )}

        <SearchBar />

        {!userInfo && !loading && (
          <div className="suggestions-container">
            <span className="suggestions-label">Try searching a handle:</span>
            <div className="suggestions-list">
              {suggestions.map((h) => (
                <button
                  key={h}
                  className="suggestion-tag"
                  onClick={() => handleSuggestionClick(h)}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Profile Card and Navigation Panel */}
      {userInfo && (
        <div className="profile-display-section">
          <ProfileCard />

          {/* Bottom Navigation Cards */}
          <div className="navigation-cards-grid">
            
            {/* Practice Questions Card */}
            <Link to="/practice" className="nav-card glass-panel">
              <div className="nav-card-icon-wrapper practice-color">
                <BookOpen size={28} />
              </div>
              <div className="nav-card-info">
                <h3>📚 Practice Questions</h3>
                <p>Sharpen your skills with problems matching your exact rating and category performance metrics.</p>
              </div>
              <div className="nav-card-hover-border"></div>
            </Link>

            {/* Contest History Card */}
            <Link to="/contests" className="nav-card glass-panel">
              <div className="nav-card-icon-wrapper contests-color">
                <Trophy size={28} />
              </div>
              <div className="nav-card-info">
                <h3>🏆 Contest History</h3>
                <p>Review rated contests, track rating increments, check standings, and analyze progress graphs.</p>
              </div>
              <div className="nav-card-hover-border"></div>
            </Link>

          </div>
        </div>
      )}

      <style>{`
        .home-container {
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          max-width: 1000px;
          margin: 0 auto;
          min-height: calc(100vh - 120px);
          justify-content: center;
        }

        .home-hero-section {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .welcome-box {
          width: 100%;
          max-width: 600px;
          border-radius: 12px;
          overflow: hidden;
          text-align: left;
          background: rgba(14, 18, 27, 0.4);
        }

        .terminal-header {
          background: var(--bg-tertiary);
          padding: 8px 16px;
          font-family: var(--font-mono);
          font-size: 0.75rem;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 8px;
          border-bottom: 1px solid var(--border-color);
        }

        .terminal-icon {
          color: var(--accent-green);
        }

        .terminal-body {
          padding: 24px;
        }

        .welcome-title {
          font-size: 1.8rem;
          font-weight: 800;
          margin-bottom: 12px;
          background: linear-gradient(135deg, #fff, #9ca3af);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .welcome-desc {
          color: var(--text-secondary);
          line-height: 1.6;
          font-size: 0.95rem;
        }

        .suggestions-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          margin-top: -12px;
        }

        .suggestions-label {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .suggestions-list {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .suggestion-tag {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          border-radius: 6px;
          padding: 6px 12px;
          font-family: var(--font-mono);
          font-size: 0.8rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .suggestion-tag:hover {
          border-color: var(--accent-purple);
          color: var(--text-primary);
          background: rgba(139, 92, 246, 0.1);
          transform: translateY(-1px);
        }

        .profile-display-section {
          width: 100%;
        }

        .navigation-cards-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          width: 100%;
          max-width: 800px;
          margin: 30px auto 0 auto;
        }

        .nav-card {
          padding: 24px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
          gap: 16px;
          cursor: pointer;
          text-decoration: none;
          color: inherit;
          position: relative;
          overflow: hidden;
        }

        .nav-card-icon-wrapper {
          width: 52px;
          height: 52px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
        }

        .practice-color {
          background: linear-gradient(135deg, #3b82f6, #06b6d4);
          box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3);
        }

        .contests-color {
          background: linear-gradient(135deg, #f59e0b, #ef4444);
          box-shadow: 0 4px 14px rgba(245, 158, 11, 0.3);
        }

        .nav-card-info h3 {
          font-size: 1.2rem;
          margin-bottom: 8px;
          color: #fff;
        }

        .nav-card-info p {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .nav-card:hover {
          transform: translateY(-4px);
        }

        @media (max-width: 768px) {
          .navigation-cards-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
        }
      `}</style>
    </div>
  );
}

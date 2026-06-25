import React from 'react';
import { useUser } from '../../context/UserContext';
import { getRankInfo } from '../../utils/ratingUtils';
import { Award, TrendingUp, ShieldAlert, MapPin, Building } from 'lucide-react';

export default function ProfileCard() {
  const { userInfo } = useUser();

  if (!userInfo) return null;

  const currentRank = getRankInfo(userInfo.rating);
  const maxRank = getRankInfo(userInfo.maxRating);

  return (
    <div className="profile-card-container animate-fade-in">
      <div className="profile-card glass-panel">
        
        {/* Left Side: Avatar */}
        <div className="profile-avatar-section">
          <div className="profile-avatar-container" style={{ borderColor: currentRank.color }}>
            <img 
              src={userInfo.titlePhoto || userInfo.avatar || 'https://via.placeholder.com/150'} 
              alt={userInfo.handle} 
              className="profile-avatar-img"
            />
          </div>
          <h2 className="profile-handle" style={{ color: currentRank.color }}>{userInfo.handle}</h2>
          {userInfo.rank && (
            <span className={`rank-badge ${currentRank.className}`}>
              {userInfo.rank}
            </span>
          )}
        </div>

        {/* Right Side: Detailed Stats */}
        <div className="profile-stats-section">
          <div className="stats-grid">
            
            {/* Stat Item: Current Rating */}
            <div className="stat-card">
              <div className="stat-header">
                <Award size={18} className="stat-icon" style={{ color: currentRank.color }} />
                <span className="stat-title">Current Rating</span>
              </div>
              <div className="stat-value" style={{ color: currentRank.color }}>
                {userInfo.rating !== undefined ? userInfo.rating : 'N/A'}
              </div>
              <div className="stat-footer">
                Rank: <span style={{ color: currentRank.color, fontWeight: 600 }}>{userInfo.rank || 'Unrated'}</span>
              </div>
            </div>

            {/* Stat Item: Max Rating */}
            <div className="stat-card">
              <div className="stat-header">
                <TrendingUp size={18} className="stat-icon" style={{ color: maxRank.color }} />
                <span className="stat-title">Peak Rating</span>
              </div>
              <div className="stat-value" style={{ color: maxRank.color }}>
                {userInfo.maxRating !== undefined ? userInfo.maxRating : 'N/A'}
              </div>
              <div className="stat-footer">
                Peak Rank: <span style={{ color: maxRank.color, fontWeight: 600 }}>{userInfo.maxRank || 'N/A'}</span>
              </div>
            </div>

          </div>

          {/* User Details list */}
          <div className="profile-details-list">
            {userInfo.country && (
              <div className="detail-item">
                <MapPin size={16} className="detail-icon" />
                <span>Location: <strong>{userInfo.country}</strong>{userInfo.city ? `, ${userInfo.city}` : ''}</span>
              </div>
            )}
            {userInfo.organization && (
              <div className="detail-item">
                <Building size={16} className="detail-icon" />
                <span>Org: <strong>{userInfo.organization}</strong></span>
              </div>
            )}
            <div className="detail-item">
              <ShieldAlert size={16} className="detail-icon" />
              <span>Contribution: <strong style={{ color: userInfo.contribution >= 0 ? '#10b981' : '#ef4444' }}>
                {userInfo.contribution >= 0 ? `+${userInfo.contribution}` : userInfo.contribution}
              </strong></span>
            </div>
          </div>
        </div>

      </div>

      <style>{`
        .profile-card-container {
          width: 100%;
          max-width: 800px;
          margin: 30px auto;
        }

        .profile-card {
          display: flex;
          gap: 32px;
          padding: 32px;
          border-radius: 16px;
          align-items: center;
          text-align: left;
        }

        .profile-avatar-section {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding-right: 32px;
          border-right: 1px solid var(--border-color);
        }

        .profile-avatar-container {
          width: 130px;
          height: 130px;
          border-radius: 50%;
          overflow: hidden;
          border: 4px solid;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
          background: var(--bg-tertiary);
          margin-bottom: 16px;
        }

        .profile-avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .profile-handle {
          font-family: var(--font-mono);
          font-size: 1.6rem;
          font-weight: 700;
          margin-bottom: 10px;
          letter-spacing: -0.5px;
        }

        .profile-stats-section {
          flex: 2;
          display: flex;
          flex-direction: column;
          gap: 24px;
          width: 100%;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }

        .stat-card {
          background: rgba(8, 11, 17, 0.4);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .stat-header {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .stat-icon {
          flex-shrink: 0;
        }

        .stat-title {
          font-size: 0.8rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-weight: 600;
        }

        .stat-value {
          font-family: var(--font-mono);
          font-size: 1.8rem;
          font-weight: 700;
        }

        .stat-footer {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .profile-details-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          background: rgba(255, 255, 255, 0.01);
          border-radius: 8px;
          padding: 12px;
          border: 1px dashed rgba(255, 255, 255, 0.05);
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .detail-icon {
          color: var(--text-muted);
        }

        @media (max-width: 768px) {
          .profile-card {
            flex-direction: column;
            gap: 24px;
            padding: 24px;
          }
          .profile-avatar-section {
            padding-right: 0;
            border-right: none;
            padding-bottom: 24px;
            border-bottom: 1px solid var(--border-color);
            width: 100%;
          }
          .stats-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { Terminal, LogOut } from 'lucide-react';

export default function Hero() {
  const navigate = useNavigate();
  const { handle, logout } = useUser();

  const handleLogoClick = () => {
    navigate('/');
  };

  return (
    <header className="hero-bar animate-fade-in">
      <div className="hero-content">
        <div className="hero-brand" onClick={handleLogoClick} style={{ cursor: 'pointer' }}>
          {/* Left half: competitive coding illustration */}
          <div className="hero-logo-container">
            <img 
              src="https://static.vecteezy.com/system/resources/previews/010/140/091/original/black-and-white-coding-icon-on-isolated-background-free-vector.jpg" 
              alt="Code Daily Logo" 
              className="hero-logo-img"
            />
          </div>
          
          {/* Right half: header text */}
          <div className="hero-title-container">
            <h1 className="hero-title text-glow">Code Daily</h1>
            <p className="hero-subtitle">Codeforces Profile Analyser</p>
          </div>
        </div>

        {handle && (
          <div className="hero-user-badge">
            <span className="hero-username">{handle}</span>
            <button className="btn-logout" onClick={() => { logout(); navigate('/'); }} title="Exit Session">
              <LogOut size={16} />
              <span>Exit</span>
            </button>
          </div>
        )}
      </div>

      <style>{`
        .hero-bar {
          position: sticky;
          top: 0;
          z-index: 100;
          width: 100%;
          background: rgba(14, 18, 27, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border-color);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }

        .hero-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 12px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .hero-brand {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .hero-logo-container {
          width: 52px;
          height: 52px;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000;
        }

        .hero-logo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: brightness(0.95);
        }

        .hero-title-container {
          display: flex;
          flex-direction: column;
        }

        .hero-title {
          font-size: 1.8rem;
          font-weight: 800;
          color: #fff;
          line-height: 1.1;
          margin: 0;
          background: linear-gradient(135deg, #a78bfa, #60a5fa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-subtitle {
          font-size: 0.75rem;
          color: var(--text-muted);
          font-family: var(--font-mono);
          margin-top: 2px;
          letter-spacing: 0.5px;
        }

        .hero-user-badge {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .hero-username {
          font-family: var(--font-mono);
          font-weight: 600;
          color: #60a5fa;
          background: rgba(96, 165, 250, 0.1);
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.85rem;
          border: 1px solid rgba(96, 165, 250, 0.2);
        }

        .btn-logout {
          background: rgba(239, 68, 68, 0.1);
          color: var(--accent-red);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 6px;
          padding: 5px 10px;
          font-family: var(--font-sans);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s ease;
        }

        .btn-logout:hover {
          background: rgba(239, 68, 68, 0.2);
          border-color: var(--accent-red);
          transform: translateY(-1px);
        }

        @media (max-width: 768px) {
          .hero-content {
            padding: 10px 16px;
          }
          .hero-title {
            font-size: 1.4rem;
          }
          .hero-subtitle {
            display: none;
          }
          .hero-logo-container {
            width: 40px;
            height: 40px;
          }
          .hero-username {
            display: none;
          }
        }
      `}</style>
    </header>
  );
}

import React, { useState } from 'react';
import { useUser } from '../../context/UserContext';
import { Search, AlertCircle } from 'lucide-react';

export default function SearchBar() {
  const { fetchUserData, loading, error: apiError } = useUser();
  const [inputVal, setInputVal] = useState('');
  const [localError, setLocalError] = useState(null);

  const validateHandle = (handle) => {
    const trimmed = handle.trim();
    if (!trimmed) {
      return 'Handle cannot be empty.';
    }
    // Codeforces handles consist of letters, digits, underscores and hyphens. Length 3-24.
    const cfRegex = /^[a-zA-Z0-9_-]{3,24}$/;
    if (!cfRegex.test(trimmed)) {
      return 'Handles must be 3-24 characters and only contain letters, digits, underscores (_), or dashes (-).';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateHandle(inputVal);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    setLocalError(null);
    await fetchUserData(inputVal.trim());
  };

  return (
    <div className="search-bar-container animate-fade-in">
      <form onSubmit={handleSubmit} className="search-form glass-panel">
        <div className="search-input-wrapper">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            className="cf-input search-input"
            placeholder="Enter Codeforces Handle..."
            value={inputVal}
            onChange={(e) => {
              setInputVal(e.target.value);
              if (localError) setLocalError(null);
            }}
            disabled={loading}
            maxLength={24}
          />
        </div>
        <button type="submit" className="btn-primary search-btn" disabled={loading}>
          {loading ? (
            <>
              <span className="loader" style={{ width: '16px', height: '16px', borderTopColor: '#fff' }}></span>
              <span>Searching...</span>
            </>
          ) : (
            <span>Search</span>
          )}
        </button>
      </form>

      {(localError || apiError) && (
        <div className="search-error glass-panel">
          <AlertCircle size={18} className="error-icon" />
          <span className="error-text">{localError || apiError}</span>
        </div>
      )}

      <style>{`
        .search-bar-container {
          width: 100%;
          max-width: 600px;
          margin: 40px auto;
        }

        .search-form {
          display: flex;
          gap: 12px;
          padding: 12px;
          border-radius: 12px;
          align-items: center;
        }

        .search-input-wrapper {
          position: relative;
          flex-grow: 1;
          display: flex;
          align-items: center;
        }

        .search-icon {
          position: absolute;
          left: 14px;
          color: var(--text-muted);
          pointer-events: none;
        }

        .search-input {
          width: 100%;
          padding-left: 44px;
          height: 48px;
          background: rgba(8, 11, 17, 0.6);
          border-color: rgba(255, 255, 255, 0.05);
        }

        .search-input:focus {
          background: var(--bg-secondary);
        }

        .search-btn {
          height: 48px;
          min-width: 110px;
        }

        .search-error {
          margin-top: 16px;
          padding: 12px 16px;
          border-color: rgba(239, 68, 68, 0.2);
          background: rgba(239, 68, 68, 0.08);
          color: #fca5a5;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.9rem;
          border-radius: 8px;
        }

        .error-icon {
          color: var(--accent-red);
          flex-shrink: 0;
        }

        .error-text {
          line-height: 1.4;
          text-align: left;
        }

        @media (max-width: 600px) {
          .search-form {
            flex-direction: column;
            align-items: stretch;
          }
          .search-btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

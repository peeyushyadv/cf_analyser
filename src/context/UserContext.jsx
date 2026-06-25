import React, { createContext, useState, useEffect, useContext } from 'react';
import {
  fetchUserInfo,
  fetchUserRating,
  fetchUserStatus,
  fetchProblemset
} from '../utils/cfApi';
import {
  getSolvedProblems,
  calculateTargetRating,
  calculateCategoryStats
} from '../utils/ratingUtils';
import { getRecommendedProblems } from '../utils/problemFilter';

const UserContext = createContext();

export function UserProvider({ children }) {
  const [handle, setHandle] = useState(() => {
    return localStorage.getItem('cf_searched_handle') || '';
  });
  const [userInfo, setUserInfo] = useState(null);
  const [contests, setContests] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState(new Set());
  
  // Rating states
  const [globalTarget, setGlobalTarget] = useState(null);
  const [categoryStats, setCategoryStats] = useState({});
  const [recommendations, setRecommendations] = useState({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Auto-fetch if handle is stored on reload
  useEffect(() => {
    const savedHandle = localStorage.getItem('cf_searched_handle');
    if (savedHandle) {
      fetchUserData(savedHandle);
    }
  }, []);

  async function fetchUserData(searchHandle) {
    if (!searchHandle || searchHandle.trim() === '') {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Fetch User Info (validates handle)
      const info = await fetchUserInfo(searchHandle);
      
      // 2. Fetch Contests and Submissions and Problemset in parallel
      const [contestHistory, userStatus, problemsetData] = await Promise.all([
        fetchUserRating(searchHandle),
        fetchUserStatus(searchHandle),
        fetchProblemset()
      ]);

      // 3. Extract Solved Problems
      const solvedSet = getSolvedProblems(userStatus);

      // 4. Calculate difficulty target based on current rating
      // Codeforces ratings range from 0 to 3500+; userInfo.rating is undefined for unrated
      const targetRatingInfo = calculateTargetRating(info.rating, solvedSet, problemsetData.problems);

      // 5. Calculate statistics and displays for each category tag
      const stats = calculateCategoryStats(targetRatingInfo.finalTarget, solvedSet, problemsetData.problems);

      // 6. Filter recommendations
      const recs = getRecommendedProblems(problemsetData.problems, solvedSet, targetRatingInfo.finalTarget, stats);

      // 7. Update States
      setUserInfo(info);
      setContests(contestHistory);
      setSubmissions(userStatus);
      setSolvedProblems(solvedSet);
      setGlobalTarget(targetRatingInfo);
      setCategoryStats(stats);
      setRecommendations(recs);
      setHandle(info.handle);

      // Persist handle
      localStorage.setItem('cf_searched_handle', info.handle);
    } catch (err) {
      console.error('Failed to load CF user session:', err);
      setError(err.message || 'An error occurred while loading Codeforces data.');
      // Keep previous user info if fetching failed, or clear? Better to clear to prevent inconsistent states.
      setUserInfo(null);
      setContests([]);
      setSubmissions([]);
      setSolvedProblems(new Set());
      setGlobalTarget(null);
      setCategoryStats({});
      setRecommendations({});
      localStorage.removeItem('cf_searched_handle');
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setHandle('');
    setUserInfo(null);
    setContests([]);
    setSubmissions([]);
    setSolvedProblems(new Set());
    setGlobalTarget(null);
    setCategoryStats({});
    setRecommendations({});
    localStorage.removeItem('cf_searched_handle');
  }

  return (
    <UserContext.Provider
      value={{
        handle,
        userInfo,
        contests,
        submissions,
        solvedProblems,
        globalTarget,
        categoryStats,
        recommendations,
        loading,
        error,
        fetchUserData,
        logout
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

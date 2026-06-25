const BASE_URL = 'https://codeforces.com';

async function fetchFromCF(endpoint) {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`);
    if (!response.ok) {
      const text = await response.text();
      let errMsg = `Codeforces API error (HTTP ${response.status})`;
      try {
        const json = JSON.parse(text);
        if (json.comment) errMsg = json.comment;
      } catch (e) {}
      throw new Error(errMsg);
    }
    const data = await response.json();
    if (data.status !== 'OK') {
      throw new Error(data.comment || 'Codeforces API request failed');
    }
    return data.result;
  } catch (error) {
    console.error(`Error fetching from Codeforces (${endpoint}):`, error);
    throw error;
  }
}

export async function fetchUserInfo(handle) {
  const result = await fetchFromCF(`/api/user.info?handles=${encodeURIComponent(handle)}`);
  return result[0];
}

export async function fetchUserRating(handle) {
  return await fetchFromCF(`/api/user.rating?handle=${encodeURIComponent(handle)}`);
}

export async function fetchUserStatus(handle) {
  return await fetchFromCF(`/api/user.status?handle=${encodeURIComponent(handle)}`);
}

export async function fetchProblemset() {
  const CACHE_KEY = 'cf_problemset_cache';
  const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const { timestamp, data } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_TTL) {
        console.log('Serving CF problemset from local cache');
        return data;
      }
    }
  } catch (e) {
    console.warn('Failed to read from localStorage cache', e);
  }

  // Fetch new data
  console.log('Fetching CF problemset from API...');
  const data = await fetchFromCF('/api/problemset.problems');
  
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      timestamp: Date.now(),
      data: data
    }));
  } catch (e) {
    console.warn('Failed to write to localStorage cache (quota exceeded or other issue)', e);
  }

  return data;
}

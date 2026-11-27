import { useState, useEffect } from "react";

const API_URL = "https://space-api.fcc.lol/moon";
const API_TIMEOUT_MS = 10000;
const STORAGE_KEY = "moonData";
const STORED_MAX_AGE_MS = 30 * 60 * 1000;

// Last API response, so reloads render instantly while the fresh request runs
function readStored() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored && Date.now() - new Date(stored.timestamp).getTime() < STORED_MAX_AGE_MS) {
      return stored;
    }
  } catch {
    // ignore unavailable or corrupt storage
  }
  return null;
}

function store(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function useMoonData() {
  const [data, setData] = useState(readStored);
  const [loading, setLoading] = useState(() => data === null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let retryTimer;

    const fetchMoonData = async () => {
      clearTimeout(retryTimer);
      try {
        // Use the request index.html already started, if there is one
        const prefetch = window.__moonPrefetch;
        window.__moonPrefetch = null;
        if (prefetch) {
          const json = await prefetch;
          setData(json);
          store(json);
          setError(null);
          return;
        }
        const response = await fetch(API_URL, {
          signal: AbortSignal.timeout(API_TIMEOUT_MS)
        });
        if (!response.ok) {
          throw new Error(`Failed to fetch moon data (${response.status})`);
        }
        const json = await response.json();
        setData(json);
        store(json);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching moon data:", err);
        // Don't wait 15 minutes to recover from a transient failure
        retryTimer = setTimeout(fetchMoonData, 30000);
      } finally {
        setLoading(false);
      }
    };

    fetchMoonData();
    const interval = setInterval(fetchMoonData, 900000); // Refresh every 15 minutes

    return () => {
      clearInterval(interval);
      clearTimeout(retryTimer);
    };
  }, []);

  return { data, loading, error };
}

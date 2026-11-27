import { useState, useEffect } from "react";

const API_URL = "https://space-api.fcc.lol/moon";
const API_TIMEOUT_MS = 10000;

export function useMoonData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let retryTimer;

    const fetchMoonData = async () => {
      clearTimeout(retryTimer);
      try {
        const response = await fetch(API_URL, {
          signal: AbortSignal.timeout(API_TIMEOUT_MS)
        });
        if (!response.ok) {
          throw new Error(`Failed to fetch moon data (${response.status})`);
        }
        setData(await response.json());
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

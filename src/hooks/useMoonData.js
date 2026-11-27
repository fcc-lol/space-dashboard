import { useState, useEffect } from "react";
import { computeMoonData } from "../lib/moon";
import { LAT, LNG } from "../constants";

const API_URL = "https://space-api.fcc.lol/moon";
const API_TIMEOUT_MS = 8000;

// Moon data is computed locally (instant, no network), then refined with
// NASA's values from space-api when that responds.
export function useMoonData() {
  const [local, setLocal] = useState(() => computeMoonData(new Date(), LAT, LNG));
  const [remote, setRemote] = useState(null);

  // Recompute every minute so phase/rise/set roll over without a reload
  useEffect(() => {
    const interval = setInterval(
      () => setLocal(computeMoonData(new Date(), LAT, LNG)),
      60000
    );
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchMoonData = async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
      try {
        const response = await fetch(API_URL, { signal: controller.signal });
        if (!response.ok) throw new Error(`space-api returned ${response.status}`);
        setRemote(await response.json());
      } catch (err) {
        console.warn("Using locally computed moon data:", err.message);
      } finally {
        clearTimeout(timeout);
      }
    };

    fetchMoonData();
    const interval = setInterval(fetchMoonData, 900000); // Refresh every 15 minutes
    return () => clearInterval(interval);
  }, []);

  const position = remote?.position;
  const data = {
    ...local,
    phase: {
      ...local.phase,
      age: remote?.phase?.age ?? local.phase.age
    },
    position: {
      ...local.position,
      distance: position?.distance ?? local.position.distance,
      diameter: position?.diameter ?? local.position.diameter,
      posangle: position?.posangle ?? local.position.posangle
    },
    obscuration: remote?.obscuration ?? local.obscuration
  };

  return { data, loading: false, error: null };
}

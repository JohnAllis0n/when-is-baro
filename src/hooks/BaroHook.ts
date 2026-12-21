import { useState, useEffect } from "react";
import type { BaroData } from "../interfaces/BaroData";

const CACHE_KEY = "baroDataCache";

// setTimeout fires immediately for delays above this (about 24.8 days).
export const MAX_TIMEOUT = 2 ** 31 - 1;

const getBaroData = async (
  setBaroData: React.Dispatch<React.SetStateAction<BaroData | undefined>>,
  setError: React.Dispatch<React.SetStateAction<string | undefined>>
) => {
  try {
    setError(undefined);
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        const { data, expiry } = JSON.parse(cached);
        if (data && expiry && new Date(expiry) > new Date()) {
          setBaroData({
            relay: data.relay,
            arrival: new Date(data.arrival),
            departure: new Date(data.departure),
          });
          return;
        }
      } catch {
        // Corrupt cache entry: drop it and fetch fresh data below.
        localStorage.removeItem(CACHE_KEY);
      }
    }

    const response = await fetch(import.meta.env.VITE_API_ENDPOINT);
    if (!response.ok) {
      setBaroData(undefined);
      setError("Could not load Baro data. Please try again later.");
      return;
    }
    const data = await response.json();

    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        data: {
          relay: data.relay,
          arrival: data.arrival,
          departure: data.departure,
        },
        expiry: data.departure,
      })
    );

    setBaroData({
      relay: data.relay,
      arrival: new Date(data.arrival),
      departure: new Date(data.departure),
    });
  } catch (error) {
    console.error("Error fetching Baro data:", error);
    setBaroData(undefined);
    setError("Could not load Baro data. Please try again later.");
  }
};

export function useBaro() {
  const [baroData, setBaroData] = useState<BaroData | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    getBaroData(setBaroData, setError);
  }, []);

  // Fetch the next visit once Baro leaves, so a tab left open doesn't keep
  // showing a departure time that has already passed. A minute's grace gives
  // the API time to move on to the next visit.
  useEffect(() => {
    if (!baroData) return;
    const delay = baroData.departure.getTime() - Date.now() + 60_000;
    if (delay <= 0 || delay > MAX_TIMEOUT) return;
    const timerId = setTimeout(() => getBaroData(setBaroData, setError), delay);
    return () => clearTimeout(timerId);
  }, [baroData]);

  return { baroData, error };
}

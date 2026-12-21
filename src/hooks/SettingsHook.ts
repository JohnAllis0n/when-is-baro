import { useLocalStorage } from "usehooks-ts";
import { DefaultSettings, type SettingsData } from "../data/SettingsData";

export function useSettings(): [SettingsData, typeof setSettings] {
  const [settings, setSettings] = useLocalStorage<SettingsData>(
    "settings-data",
    DefaultSettings
  );

  // Settings saved before a field existed won't have it, so fill gaps from
  // the defaults (e.g. backgroundIndex for returning visitors).
  return [{ ...DefaultSettings, ...settings }, setSettings];
}

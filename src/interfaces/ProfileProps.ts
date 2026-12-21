import type { SettingsData } from "../data/SettingsData";

export interface ProfileProps {
  setShow: (show: boolean) => void;
  // Whether this window is in front, and a callback to bring it there.
  active: boolean;
  onFocus: () => void;
  settings: SettingsData;
  setSettings: (settings: SettingsData) => void;
}

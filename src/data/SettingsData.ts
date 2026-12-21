export interface SettingsData {
  username: string;
  themeIndex: number;
  backgroundIndex: number;
  notifications: boolean;
}

export const DefaultSettings: SettingsData = {
  username: "User",
  themeIndex: 1,
  backgroundIndex: 0,
  notifications: false
};

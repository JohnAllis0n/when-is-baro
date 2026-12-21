import { useState, useEffect } from "react";
import { createGlobalStyle, ThemeProvider } from "styled-components";
import {
  AppBar,
  Button,
  MenuList,
  MenuListItem,
  Separator,
  styleReset,
  Toolbar,
} from "react95";

import ms_sans_serif from "react95/dist/fonts/ms_sans_serif.woff2";
import ms_sans_serif_bold from "react95/dist/fonts/ms_sans_serif_bold.woff2";

import lotusSmallUrl from "./assets/lotusSmall.png";

import Chatbot from "./components/Chatbot";
import Profile from "./components/Profile";
import Clock from "./components/Clock";
import TaskbarButton from "./components/TaskbarButton";

import { Themes } from "./data/Themes";
import { Backgrounds } from "./data/Backgrounds";
import { DefaultSettings } from "./data/SettingsData";
import { useSettings } from "./hooks/SettingsHook";
import { useLocale } from "./hooks/LocaleHook";
import { useBaro, MAX_TIMEOUT } from "./hooks/BaroHook";

const GlobalStyles = createGlobalStyle`
  ${styleReset}
  @font-face {
    font-family: 'ms_sans_serif';
    src: url('${ms_sans_serif}') format('woff2');
    font-weight: 400;
    font-style: normal
  }
  @font-face {
    font-family: 'ms_sans_serif';
    src: url('${ms_sans_serif_bold}') format('woff2');
    font-weight: bold;
    font-style: normal
  }
  body, input, select, textarea {
    font-family: 'ms_sans_serif';
  }
`;

type WindowId = "chatbot" | "profile";

const ducatsUrl = `${import.meta.env.BASE_URL}ducats.png`;

const App = () => {
  const [showProfile, setShowProfile] = useState(false);
  const [showChatbot, setShowChatbot] = useState(true);
  const [showStart, setShowStart] = useState(false);
  const [focused, setFocused] = useState<WindowId>("chatbot");

  // The window in front: the focused one if it's open, otherwise the other.
  const isOpen = (id: WindowId) =>
    id === "chatbot" ? showChatbot : showProfile;
  const activeWindow: WindowId | undefined = isOpen(focused)
    ? focused
    : (["chatbot", "profile"] as const).find(isOpen);

  const openChatbot = () => {
    setShowChatbot(true);
    setFocused("chatbot");
  };
  const openProfile = () => {
    setShowProfile(true);
    setFocused("profile");
  };

  const [settings, setSettings] = useSettings();

  const locale = useLocale();
  const { baroData, error } = useBaro();

  useEffect(() => {
    if (
      settings.notifications &&
      baroData &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      const now = new Date();
      const arrival = new Date(baroData.arrival);
      const timeout = arrival.getTime() - now.getTime();
      // Past MAX_TIMEOUT, setTimeout would fire straight away and announce
      // an arrival that hasn't happened.
      if (timeout > 0 && timeout <= MAX_TIMEOUT) {
        const timerId = setTimeout(() => {
          new Notification("Baro Ki'Teer has arrived!", {
            body: `Baro is now at the ${baroData.relay}.`,
            icon: ducatsUrl,
          });
        }, timeout);
        return () => clearTimeout(timerId);
      }
    }
  }, [settings.notifications, baroData]);

  return (
    <ThemeProvider theme={(Themes[settings.themeIndex] ?? Themes[DefaultSettings.themeIndex]).theme}>
      <div
        style={{
          minHeight: "100dvh",
          minWidth: "100dvw",
          backgroundImage: `url(${(Backgrounds[settings.backgroundIndex] ?? Backgrounds[DefaultSettings.backgroundIndex]).url})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundColor: "#000",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <GlobalStyles />
        <div style={{ flex: 1, position: "relative" }}>
          {showProfile && (
            <Profile
              setShow={setShowProfile}
              active={activeWindow === "profile"}
              onFocus={() => setFocused("profile")}
              settings={settings}
              setSettings={setSettings}
            />
          )}
          {showChatbot && (
            <Chatbot
              showProfile={showProfile}
              setShowProfile={(show) => (show ? openProfile() : setShowProfile(false))}
              setShow={setShowChatbot}
              active={activeWindow === "chatbot"}
              onFocus={() => setFocused("chatbot")}
              settings={settings}
              setSettings={setSettings}
              locale={locale}
              baroData={baroData}
              error={error}
            />
          )}
        </div>
        {showStart && (
          <MenuList
            style={{
              position: "absolute",
              left: 5,
              bottom: 42,
              padding: "0.313rem",
              zIndex: 11,
            }}
          >
            <MenuListItem
              onClick={() => {
                openChatbot();
                setShowStart(false);
              }}
              disabled={showChatbot}
            >
              <p>Messenger</p>
            </MenuListItem>
            <MenuListItem
              onClick={() => {
                openProfile();
                setShowStart(false);
              }}
            >
              <p>My Profile</p>
            </MenuListItem>
            <Separator />
            <MenuListItem>
              <p>Logout</p>
            </MenuListItem>
          </MenuList>
        )}
        <AppBar
          style={{
            position: "sticky",
            bottom: 0,
            width: "100vw",
            zIndex: 10,
          }}
        >
          <Toolbar style={{ justifyContent: "space-between", gap: "0.25rem" }}>
            <div
              style={{
                display: "flex",
                gap: "0.25rem",
                flex: 1,
                minWidth: 0,
              }}
            >
              <Button
                style={{ fontWeight: "bold" }}
                onClick={() => setShowStart(!showStart)}
              >
                <img
                  src={lotusSmallUrl}
                  alt="Lotus Logo"
                  style={{ marginRight: "0.625rem" }}
                  width={32}
                />{" "}
                Start
              </Button>
              {showChatbot && (
                <TaskbarButton
                  label="Baro Bot"
                  icon={ducatsUrl}
                  active={activeWindow === "chatbot"}
                  onClick={() => setFocused("chatbot")}
                />
              )}
              {showProfile && (
                <TaskbarButton
                  label="My Profile"
                  icon={lotusSmallUrl}
                  active={activeWindow === "profile"}
                  onClick={() => setFocused("profile")}
                />
              )}
            </div>
            <Clock locale={locale} />
          </Toolbar>
        </AppBar>
      </div>
    </ThemeProvider>
  );
};
export default App;

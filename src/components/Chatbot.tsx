import { Delete } from "@react95/icons/Delete";
import {
  Avatar,
  Button,
  Frame,
  Hourglass,
  Separator,
  Window,
  WindowContent,
  WindowHeader,
} from "react95";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Rnd } from "react-rnd";
import lotusUrl from "../assets/lotus.png";
import type { ChatbotProps } from "../interfaces/ChatbotProps";
import type { RndState } from "../interfaces/RndState";
import { WhatElseDidTheyMake } from "./messages/WhatElseDidTheyMake";
import { WhoMadeThis } from "./messages/WhoMadeThis";
import { TennoConRelay, ShowTennoConRelay } from "../data/TennoConRelay";
import { IgnoreDrag } from "../data/IgnoreDrag";

// Served from public/ so the favicon, manifest and chat share one copy.
const ducatsUrl = `${import.meta.env.BASE_URL}ducats.png`;

export default function Chatbot(props: Readonly<ChatbotProps>) {
  const [rndState, setRndState] = useState<RndState>({
    x: 200,
    y: 30,
    width: 960,
    height: 683,
  });

  const [conversation, setConversation] = useState<
    {
      name: string;
      message: string | ReactNode;
      image: string | undefined;
      primary: string;
    }[]
  >([
    {
      image: ducatsUrl,
      name: "Automated Message",
      message: "This site is not affiliated with Digital Extremes.",
      primary: "blue",
    },
  ]);

  const [whoMadeThisSent, setWhoMadeThisSent] = useState(false);

  const [messageLoading, setMessageLoading] = useState(false);
  const scrollViewRef = useRef<HTMLDivElement>(null);

  // Pending "typing" timers, cancelled if the window closes mid-reply.
  const typingTimersRef = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const timers = typingTimersRef.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  useEffect(() => {
    const scrollView = scrollViewRef.current;
    if (scrollView) {
      scrollView.scrollTop = scrollView.scrollHeight;
    }
  }, [conversation]);

  const addMessage = (
    name: string,
    message: string | ReactNode,
    image: string | undefined,
    primary: "red" | "blue",
    wait?: boolean,
    onDone?: () => void
  ) => {
    setMessageLoading(true);
    if (wait) {
      const randomWait = Math.random() * 2;
      setConversation((prev) => [
        ...prev,
        { name, message: <Hourglass size={17} />, image, primary },
      ]);
      const timerId = setTimeout(() => {
        typingTimersRef.current.delete(timerId);
        setConversation((prev) => [
          ...prev.slice(0, -1),
          { name, message, image, primary },
        ]);
        setMessageLoading(false);
        onDone?.();
      }, randomWait * 1000);
      typingTimersRef.current.add(timerId);
    } else {
      setConversation((prev) => [...prev, { name, message, image, primary }]);
      setMessageLoading(false);
    }
  };

  const addUserMessage = (
    message: string | ReactNode,
    responderName: string,
    response: ReactNode | ReactNode[],
    responseImage: string
  ) => {
    addMessage(props.settings.username, message, lotusUrl, "red");
    // Several responses are sent one after another, each with its own
    // "typing" hourglass, so they arrive as separate chat messages.
    const responses = Array.isArray(response) ? response : [response];
    const sendResponse = (index: number) => {
      if (index >= responses.length) return;
      addMessage(responderName, responses[index], responseImage, "blue", true, () =>
        sendResponse(index + 1)
      );
    };
    sendResponse(0);
  };

  const addBaroBotMessage = () => {
    if (!props.baroData) {
      addUserMessage(
        "WHEN BARO",
        "Baro Bot",
        props.error || "Could not load Baro data. Please try again later.",
        ducatsUrl
      );
      return;
    }

    // e.g. "2:00 PM GMT+1" — the time plus the viewer's local timezone name.
    const formatTimeWithZone = (date: Date) =>
      date.toLocaleTimeString(props.locale, {
        hour12: true,
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      });

    let messages: ReactNode[];

    if (props.baroData.arrival < new Date()) {
      messages = [
        <>
          Baro Ki'Teer has arrived at{" "}
          <span
            style={{
              textDecoration: "underline",
              textDecorationThickness: "auto",
            }}
          >
            {props.baroData.relay}
          </span>{" "}
          and will depart{" "}
          {props.baroData.departure.toLocaleDateString(props.locale)} at{" "}
          {formatTimeWithZone(props.baroData.departure)}!
        </>,
      ];
    } else {
      messages = [
        <>
          Baro Ki'Teer will arrive at the{" "}
          <span
            style={{
              textDecoration: "underline",
              textDecorationThickness: "auto",
            }}
          >
            {props.baroData.relay}
          </span>{" "}
          on the {props.baroData.arrival.toLocaleDateString(props.locale)} at{" "}
          {formatTimeWithZone(props.baroData.arrival)}!
        </>,
        <>
          He will depart{" "}
          {props.baroData.departure.toLocaleDateString(props.locale)} at{" "}
          {formatTimeWithZone(props.baroData.departure)}!
        </>,
      ];
    }

    // The TennoCon relay gets its own message after Baro's, unless it is
    // switched off or has already left.
    const now = new Date();

    if (ShowTennoConRelay && TennoConRelay.departure >= now) {
      if (TennoConRelay.arrival < now) {
        messages.push(
          <>
            The {TennoConRelay.relay} is currently active! It will depart on{" "}
            {TennoConRelay.departure.toLocaleDateString(props.locale)} at{" "}
            {formatTimeWithZone(TennoConRelay.departure)}.
          </>
        );
      } else {
        messages.push(
          <>
            The {TennoConRelay.relay} will be available from{" "}
            {TennoConRelay.arrival.toLocaleDateString(props.locale)} at{" "}
            {formatTimeWithZone(TennoConRelay.arrival)} until{" "}
            {TennoConRelay.departure.toLocaleDateString(props.locale)} at{" "}
            {formatTimeWithZone(TennoConRelay.departure)}!
          </>
        );
      }
    }

    addUserMessage("WHEN BARO", "Baro Bot", messages, ducatsUrl);
  };

  return (
    <Rnd
      size={{ width: rndState.width, height: rndState.height }}
      minWidth={960}
      minHeight={683}
      lockAspectRatio={true}
      position={{ x: rndState.x, y: rndState.y }}
      onDragStop={(_event, d) => {
        setRndState((prev) => ({
          ...prev,
          x: d.x,
          y: d.y,
        }));
      }}
      onResizeStop={(_event, _direction, ref, _delta, position) => {
        setRndState((prev) => ({
          ...prev,
          width: ref.offsetWidth,
          height: ref.offsetHeight,
          x: position.x,
          y: position.y,
        }));
      }}
      style={{ zIndex: props.active ? 2 : 1 }}
      onMouseDown={props.onFocus}
      cancel={IgnoreDrag}
    >
      <Window
        className="window"
        style={{ width: rndState.width, height: rndState.height }}
      >
        <WindowHeader
          className="window-title"
          style={{
            minWidth: "18.75rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <p>Baro Bot</p>
          <Button
            style={{
              width: "1.5rem",
              height: "1.5rem",
              fontWeight: "bold",
              fontSize: "1.125rem",
              lineHeight: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
            }}
            onClick={() => props.setShow(false)}
          >
            <Delete />
          </Button>
        </WindowHeader>
        <WindowContent>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "30% 70%",
              gridTemplateRows: "auto auto",
              gap: "0.5rem",
            }}
          >
            <div
              style={{
                gridColumn: 1,
                gridRow: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                justifyContent: "flex-start",
              }}
            >
              <Avatar
                square={true}
                style={{
                  width: "100%",
                  marginBottom: "0.25rem",
                }}
                size={"lg"}
              >
                <img
                  src={ducatsUrl}
                  width={"100%"}
                  className="unselectable"
                  alt="Ducats"
                  style={{
                    userSelect: "none",
                    WebkitUserSelect: "none",
                    MozUserSelect: "none",
                    msUserSelect: "none",
                    cursor: "default",
                  }}
                />
              </Avatar>
              <div style={{ width: "100%" }}>
                <Button
                  style={{ width: "100%" }}
                  onClick={() => props.setShowProfile(true)}
                  disabled={props.showProfile}
                >
                  My Profile
                </Button>
              </div>
            </div>
            <Frame
              style={{
                gridColumn: 2,
                gridRow: 1,
                padding: "0.625rem",
                cursor: "default",
              }}
              className="no-drag"
            >
              <div
                style={{
                  width: "100%",
                  height: "18.4rem",
                  overflowY: "scroll",
                }}
                id="scroll-view"
                ref={scrollViewRef}
              >
                <div>
                  {conversation.map((msg, index) => (
                    <div
                      key={`${msg.name}-${index}`}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "row",
                          justifyItems: "center",
                        }}
                      >
                        <img
                          src={msg.image}
                          width={"50rem"}
                          height={"50rem"}
                          style={{
                            border: "0.125rem solid #000",
                            marginRight: "0.25rem",
                            userSelect: "none",
                            WebkitUserSelect: "none",
                            MozUserSelect: "none",
                            msUserSelect: "none",
                            cursor: "default",
                          }}
                          alt={`${msg.name} Avatar`}
                        ></img>
                        <div
                          style={{
                            marginBottom: "0.5rem",
                            display: "flex",
                            flexDirection: "column",
                          }}
                        >
                          <div style={{ color: msg.primary }}>{msg.name}:</div>
                          <div>{msg.message}</div>
                        </div>
                      </div>
                      <Separator />
                    </div>
                  ))}
                </div>
              </div>
            </Frame>
            <Avatar
              square={true}
              style={{
                width: "100%",
              }}
              size={"lg"}
            >
              <img
                src={lotusUrl}
                width={"100%"}
                style={{
                  userSelect: "none",
                  WebkitUserSelect: "none",
                  MozUserSelect: "none",
                  msUserSelect: "none",
                  cursor: "default",
                }}
                alt="Lotus Logo"
              ></img>
            </Avatar>
            <Frame
              style={{
                gridColumn: 2,
                gridRow: 2,
                padding: "0.625rem",
                cursor: "default",
              }}
              className="no-drag"
            >
              <Button
                style={{
                  padding: "0.625rem",
                  justifyContent: "left",
                  marginBottom: "0.25rem",
                  width: "100%",
                }}
                onClick={() => addBaroBotMessage()}
                disabled={messageLoading}
              >
                <p style={{ fontSize: "2rem", marginRight: "0.75rem" }}>
                  &bull;
                </p>
                WHEN BARO
              </Button>
              {!whoMadeThisSent && (
                <Button
                  style={{
                    padding: "0.625rem",
                    justifyContent: "left",
                    marginBottom: "0.25rem",
                    width: "100%",
                  }}
                  onClick={() => {
                    addUserMessage(
                      "Who made this?",
                      "JohnAllis0n",
                      <WhoMadeThis />,
                      ducatsUrl
                    );
                    setWhoMadeThisSent(true);
                  }}
                  disabled={messageLoading}
                >
                  <p style={{ fontSize: "2rem", marginRight: "0.75rem" }}>
                    &bull;
                  </p>
                  Who made this?
                </Button>
              )}
              {whoMadeThisSent && (
                <Button
                  style={{
                    padding: "0.625rem",
                    justifyContent: "left",
                    marginBottom: "0.25rem",
                    width: "100%",
                  }}
                  onClick={() => {
                    addUserMessage(
                      "What else did they make?",
                      "JohnAllis0n",
                      <WhatElseDidTheyMake />,
                      ducatsUrl
                    );
                    setWhoMadeThisSent(false);
                  }}
                  disabled={messageLoading}
                >
                  <p style={{ fontSize: "2rem", marginRight: "0.75rem" }}>
                    &bull;
                  </p>
                  What else did they make?
                </Button>
              )}
            </Frame>
          </div>
        </WindowContent>
      </Window>
    </Rnd>
  );
}

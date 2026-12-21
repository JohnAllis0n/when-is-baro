import { Button } from "react95";

// One box on the taskbar for an open window. Shown pressed in while that
// window is in front, like the Windows 95 taskbar.
export default function TaskbarButton({
  label,
  icon,
  active,
  onClick,
}: Readonly<{
  label: string;
  icon: string;
  active: boolean;
  onClick: () => void;
}>) {
  return (
    <Button
      active={active}
      onClick={onClick}
      title={label}
      style={{
        width: "10rem",
        minWidth: 0,
        flexShrink: 1,
        justifyContent: "flex-start",
        fontWeight: active ? "bold" : "normal",
      }}
    >
      <img
        src={icon}
        alt=""
        width={20}
        height={20}
        style={{ marginRight: "0.375rem", flexShrink: 0 }}
      />
      <span
        style={{
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </span>
    </Button>
  );
}

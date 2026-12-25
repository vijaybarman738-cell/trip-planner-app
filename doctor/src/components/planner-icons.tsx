import Svg, { Circle, Path, Rect } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
}

export function MapPinIcon({ size = 20, color = "#64748B" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 13.5c2.2-2 4.5-4.3 4.5-6.8a4.5 4.5 0 1 0-9 0c0 2.5 2.3 4.8 4.5 6.8Z"
        stroke={color}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="6.6" r="1.5" stroke={color} strokeWidth="1.6" />
      <Path
        d="M7.5 11.8 4 13.2v7l5-2 6 2 5-2v-7l-3.5-1.4"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 18.2V14.5M15 20.2v-3.7"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CalendarOutlineIcon({
  size = 20,
  color = "#64748B",
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3.5"
        y="5.5"
        width="17"
        height="15"
        rx="2.5"
        stroke={color}
        strokeWidth="1.75"
      />
      <Path
        d="M3.5 10h17M8 3.5v3.5M16 3.5v3.5"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <Circle cx="8.5" cy="14" r="1" fill={color} />
      <Circle cx="12" cy="14" r="1" fill={color} />
      <Circle cx="15.5" cy="14" r="1" fill={color} />
      <Circle cx="8.5" cy="17.2" r="1" fill={color} />
      <Circle cx="12" cy="17.2" r="1" fill={color} />
    </Svg>
  );
}

export function UsersIcon({ size = 20, color = "#64748B" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="9.2" cy="8.5" r="3" stroke={color} strokeWidth="1.75" />
      <Path
        d="M3.8 18.8c.4-3 2.6-4.8 5.4-4.8s5 1.8 5.4 4.8"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <Circle cx="16.4" cy="9.5" r="2.2" stroke={color} strokeWidth="1.65" />
      <Path
        d="M16.2 14.3c2 .2 3.6 1.6 4 4"
        stroke={color}
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function WalletIcon({ size = 20, color = "#64748B" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3.5"
        y="6.2"
        width="17"
        height="13.3"
        rx="2.5"
        stroke={color}
        strokeWidth="1.75"
      />
      <Path
        d="M5.5 6.2 16 3.7c.7-.2 1.5.3 1.6 1L18 6.2"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M14.5 11.2h6v3.6h-6a1.8 1.8 0 1 1 0-3.6Z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <Circle cx="15" cy="13" r="0.85" fill={color} />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 18, color = "#7B8494" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9.5 6.5 15 12l-5.5 5.5"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronLeftIcon({ size = 18, color = "#475569" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14.5 6.5 9 12l5.5 5.5"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronDownIcon({ size = 18, color = "#7B8494" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.5 9.5 12 15l5.5-5.5"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CheckIcon({ size = 14, color = "#FFFFFF" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12.5 9.5 17 19 7.5"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CloseIcon({ size = 18, color = "#64748B" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function BoltIcon({ size = 17, color = "#64748B" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M13 2.5 5 13h6l-1 8.5L19 11h-6l1-8.5Z"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}


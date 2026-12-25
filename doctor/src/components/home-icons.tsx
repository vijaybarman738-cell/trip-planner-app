import Svg, { Circle, Path, Rect } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
}

export function SearchSparkleIcon({ size = 20, color = "#8B5CF6" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="10.5" cy="11.5" r="6" stroke={color} strokeWidth="2.1" />
      <Path
        d="M15.2 16.2L20 21"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <Path
        d="M18.5 3.5l.65 1.85 1.85.65-1.85.65-.65 1.85-.65-1.85L16 6l1.85-.65.65-1.85z"
        fill={color}
      />
    </Svg>
  );
}

export function SparkleIcon({ size = 13, color = "#FFFFFF" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M12 2l2.1 6.4L20.5 10.5l-6.4 2.1L12 19l-2.1-6.4L3.5 10.5l6.4-2.1L12 2z" />
      <Path d="M19 2l.7 2.1L21.8 4.8l-2.1.7L19 7.6l-.7-2.1-2.1-.7 2.1-.7L19 2z" />
    </Svg>
  );
}

export function StarIcon({ size = 13, color = "#FBBF24" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M12 2.5l2.9 6.03 6.6.86-4.82 4.6 1.2 6.51L12 17.34 6.12 20.5l1.2-6.51-4.82-4.6 6.6-.86L12 2.5z" />
    </Svg>
  );
}

export function BeachIcon({ size = 24, color = "#3B7EA1" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12.5 20c0-5 1.2-8.2 3-11"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Path
        d="M15.5 9c-1.8-2.8-5.4-3.4-7.5-1.2 2.2-.3 4.8.4 7.5 1.2z"
        fill={color}
      />
      <Path
        d="M15.5 9c.2-3.2 2.8-5 5.5-4.3-1.6 1.4-3.4 2.8-5.5 4.3z"
        fill={color}
      />
      <Path
        d="M15.5 9c2.8-.6 5 1 5.5 3.6-1.7-1.2-3.6-2.4-5.5-3.6z"
        fill={color}
      />
      <Path
        d="M15.5 9c-2.8-.2-5.3 1.4-6 4 1.8-1.4 3.8-2.7 6-4z"
        fill={color}
      />
      <Path
        d="M7 20.5c1.5-.8 3.5-1 5.5-1s4 .2 5.5 1"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CitiesIcon({ size = 24, color = "#4355A6" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M4 21V6a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15H4zm2.5-12v2h2V9h-2zm3 0v2h1.5V9H9.5zm-3 4v2h2v-2h-2zm3 0v2h1.5v-2H9.5zm-3 4v2h2v-2h-2zM14.5 21v-9.5h4.5a1 1 0 0 1 1 1V21h-5.5zm1.8-6.5v2h1.8v-2h-1.8zm0 3.2v1.8h1.8v-1.8h-1.8z" />
    </Svg>
  );
}

export function MountainsIcon({ size = 24, color = "#2F7D63" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M2.5 19L9.8 6.5l4.3 7.3 2.5-3.9L21.5 19h-19z" />
    </Svg>
  );
}

export function FoodIcon({ size = 24, color = "#C97536" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.5 3.5v6a2 2 0 0 0 4 0v-6M8.5 3.5v17"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M16.5 20.5v-17c1.8 1 2.8 3.2 2.8 6v3.5h-2.8"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={color}
      />
    </Svg>
  );
}

export function RoadTripsIcon({ size = 24, color = "#4A599E" }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M6.2 6.5h11.6c.8 0 1.4.5 1.6 1.2L20.8 12v6.2a1 1 0 0 1-1 1h-1.4a1 1 0 0 1-1-1V17H6.6v1.2a1 1 0 0 1-1 1H4.2a1 1 0 0 1-1-1V12l1.4-4.3c.2-.7.8-1.2 1.6-1.2zm.7 2L6 11.2h12l-.9-2.7H6.9z" />
      <Rect x="5.5" y="13" width="2.5" height="2" rx="1" fill="#FFFFFF" />
      <Rect x="16" y="13" width="2.5" height="2" rx="1" fill="#FFFFFF" />
    </Svg>
  );
}

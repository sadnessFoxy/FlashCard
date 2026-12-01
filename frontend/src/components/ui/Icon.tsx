import Svg, { Circle, Path, Rect } from "react-native-svg";

import { colors } from "../../theme/tokens";

// Stroke icons from the design canvas (24x24 grid).
const ICONS = {
  folder: (
    <Path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  ),
  cards: (
    <>
      <Rect x={3} y={8} width={14} height={11} rx={2.5} />
      <Path d="M7 8V6a2.5 2.5 0 0 1 2.5-2.5H18A2.5 2.5 0 0 1 20.5 6v7A2.5 2.5 0 0 1 18 15.5h-1" />
    </>
  ),
  user: (
    <>
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
    </>
  ),
  chevronRight: <Path d="M9 5l7 7-7 7" />,
  chevronLeft: <Path d="M15 5l-7 7 7 7" />,
  plus: <Path d="M12 5v14M5 12h14" />,
  upload: <Path d="M12 16V4M7 9l5-5 5 5M5 20h14" />,
  send: <Path d="M4 12l16-8-6 16-3-7z" />,
  document: (
    <>
      <Path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
      <Path d="M14 3v5h5M9 13h6M9 17h6" />
    </>
  ),
  check: <Path d="M5 12.5l4.5 4.5L19 7.5" />,
  clock: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7v5l3 2" />
    </>
  ),
  alert: <Path d="M12 4l9 16H3zM12 10v4M12 17v.5" />,
  more: (
    <>
      <Circle cx={5} cy={12} r={1.4} />
      <Circle cx={12} cy={12} r={1.4} />
      <Circle cx={19} cy={12} r={1.4} />
    </>
  ),
  mail: (
    <>
      <Rect x={3} y={5} width={18} height={14} rx={2} />
      <Path d="M3 7l9 6 9-6" />
    </>
  ),
  lock: (
    <>
      <Rect x={5} y={11} width={14} height={9} rx={2} />
      <Path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  globe: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  history: (
    <>
      <Path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7" />
      <Path d="M4 4v4.7h4.7M12 8v4l3 2" />
    </>
  ),
  edit: <Path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
  trash: <Path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  quiz: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.5" />
    </>
  ),
  sparkle: (
    <Path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" />
  ),
  shuffle: <Path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />,
  close: <Path d="M6 6l12 12M18 6L6 18" />,
  logout: (
    <Path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10" />
  ),
  // Admin console
  home: <Path d="M4 11l8-7 8 7v9H4z" />,
  users: (
    <>
      <Circle cx={9} cy={8} r={3} />
      <Path d="M3 19c0-3 3-5 6-5s6 2 6 5" />
      <Circle cx={17} cy={9} r={2.5} />
      <Path d="M16 14c3 0 5 2 5 5" />
    </>
  ),
  jobs: (
    <>
      <Rect x={4} y={4} width={16} height={6} rx={2} />
      <Rect x={4} y={14} width={16} height={6} rx={2} />
    </>
  ),
  sliders: (
    <>
      <Path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <Circle cx={15} cy={7} r={2} />
      <Circle cx={9} cy={17} r={2} />
    </>
  ),
  clipboard: (
    <>
      <Rect x={5} y={4} width={14} height={17} rx={2} />
      <Path d="M9 3h6v3H9zM9 12h6M9 16h6" />
    </>
  ),
  shield: <Path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />,
  bolt: <Path d="M13 3L5 14h6l-1 7 8-11h-6z" />,
  message: <Path d="M4 5h16v11H9l-5 4z" />,
  refresh: <Path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5" />,
  search: (
    <>
      <Circle cx={11} cy={11} r={6} />
      <Path d="M20 20l-4.5-4.5" />
    </>
  ),
  key: (
    <>
      <Circle cx={8} cy={14} r={4} />
      <Path d="M11 11l8-8M16 6l3 3M14 8l2 2" />
    </>
  ),
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 22,
  color = colors.text,
  strokeWidth = 1.8,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ICONS[name]}
    </Svg>
  );
}

/** The two stacked cards of the FlashCard logo. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <Rect
        x={10}
        y={4}
        width={26}
        height={22}
        rx={6}
        fill={colors.primaryLight}
      />
      <Rect x={4} y={12} width={26} height={22} rx={6} fill={colors.primary} />
      <Path
        d="M12 23h10M12 28h6"
        stroke="#fff"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

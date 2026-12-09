import type { IconWeight } from "phosphor-react-native";
import { FolderSimpleIcon } from "phosphor-react-native/src/icons/FolderSimple";
import { CardsIcon } from "phosphor-react-native/src/icons/Cards";
import { UserIcon } from "phosphor-react-native/src/icons/User";
import { CaretRightIcon } from "phosphor-react-native/src/icons/CaretRight";
import { CaretLeftIcon } from "phosphor-react-native/src/icons/CaretLeft";
import { PlusIcon } from "phosphor-react-native/src/icons/Plus";
import { UploadSimpleIcon } from "phosphor-react-native/src/icons/UploadSimple";
import { PaperPlaneRightIcon } from "phosphor-react-native/src/icons/PaperPlaneRight";
import { FileTextIcon } from "phosphor-react-native/src/icons/FileText";
import { CheckIcon } from "phosphor-react-native/src/icons/Check";
import { ClockIcon } from "phosphor-react-native/src/icons/Clock";
import { WarningCircleIcon } from "phosphor-react-native/src/icons/WarningCircle";
import { DotsThreeIcon } from "phosphor-react-native/src/icons/DotsThree";
import { EnvelopeSimpleIcon } from "phosphor-react-native/src/icons/EnvelopeSimple";
import { LockSimpleIcon } from "phosphor-react-native/src/icons/LockSimple";
import { GlobeIcon } from "phosphor-react-native/src/icons/Globe";
import { ClockCounterClockwiseIcon } from "phosphor-react-native/src/icons/ClockCounterClockwise";
import { PencilSimpleIcon } from "phosphor-react-native/src/icons/PencilSimple";
import { TrashIcon } from "phosphor-react-native/src/icons/Trash";
import { ListChecksIcon } from "phosphor-react-native/src/icons/ListChecks";
import { SparkleIcon } from "phosphor-react-native/src/icons/Sparkle";
import { ShuffleIcon } from "phosphor-react-native/src/icons/Shuffle";
import { XIcon } from "phosphor-react-native/src/icons/X";
import { SignOutIcon } from "phosphor-react-native/src/icons/SignOut";
import { HouseIcon } from "phosphor-react-native/src/icons/House";
import { UsersIcon } from "phosphor-react-native/src/icons/Users";
import { QueueIcon } from "phosphor-react-native/src/icons/Queue";
import { SlidersHorizontalIcon } from "phosphor-react-native/src/icons/SlidersHorizontal";
import { ClipboardTextIcon } from "phosphor-react-native/src/icons/ClipboardText";
import { ShieldCheckIcon } from "phosphor-react-native/src/icons/ShieldCheck";
import { LightningIcon } from "phosphor-react-native/src/icons/Lightning";
import { ChatCircleTextIcon } from "phosphor-react-native/src/icons/ChatCircleText";
import { ArrowClockwiseIcon } from "phosphor-react-native/src/icons/ArrowClockwise";
import { MagnifyingGlassIcon } from "phosphor-react-native/src/icons/MagnifyingGlass";
import { KeyIcon } from "phosphor-react-native/src/icons/Key";
import { BookOpenTextIcon } from "phosphor-react-native/src/icons/BookOpenText";
import { EyeIcon } from "phosphor-react-native/src/icons/Eye";
import { EyeSlashIcon } from "phosphor-react-native/src/icons/EyeSlash";
import { ChartBarIcon } from "phosphor-react-native/src/icons/ChartBar";
import Svg, { Path, Rect } from "react-native-svg";

import { colors } from "../../theme/tokens";

// Phosphor icons (one family: 24px grid, round joins). Imported one by one so the
// bundle only carries the icons the app uses.
const ICONS = {
  folder: FolderSimpleIcon,
  cards: CardsIcon,
  user: UserIcon,
  chevronRight: CaretRightIcon,
  chevronLeft: CaretLeftIcon,
  plus: PlusIcon,
  upload: UploadSimpleIcon,
  send: PaperPlaneRightIcon,
  document: FileTextIcon,
  check: CheckIcon,
  clock: ClockIcon,
  alert: WarningCircleIcon,
  more: DotsThreeIcon,
  mail: EnvelopeSimpleIcon,
  lock: LockSimpleIcon,
  globe: GlobeIcon,
  history: ClockCounterClockwiseIcon,
  edit: PencilSimpleIcon,
  trash: TrashIcon,
  quiz: ListChecksIcon,
  sparkle: SparkleIcon,
  shuffle: ShuffleIcon,
  close: XIcon,
  logout: SignOutIcon,
  home: HouseIcon,
  users: UsersIcon,
  jobs: QueueIcon,
  sliders: SlidersHorizontalIcon,
  clipboard: ClipboardTextIcon,
  shield: ShieldCheckIcon,
  bolt: LightningIcon,
  message: ChatCircleTextIcon,
  refresh: ArrowClockwiseIcon,
  search: MagnifyingGlassIcon,
  key: KeyIcon,
  book: BookOpenTextIcon,
  eye: EyeIcon,
  eyeOff: EyeSlashIcon,
  chart: ChartBarIcon,
} as const;

export type IconName = keyof typeof ICONS;

/**
 * Decorative by default (hidden from screen readers): the control around it carries the
 * label. `weight` "fill" marks a selected state, "bold" small icons in badges.
 */
export function Icon({
  name,
  size = 22,
  color = colors.text,
  weight = "regular",
}: {
  name: IconName;
  size?: number;
  color?: string;
  weight?: IconWeight;
}) {
  const Glyph = ICONS[name];
  return <Glyph size={size} color={color} weight={weight} aria-hidden />;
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

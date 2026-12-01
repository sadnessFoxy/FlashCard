import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
} from "@expo-google-fonts/be-vietnam-pro";
import { Asset } from "expo-asset";

const FAMILY = "Be Vietnam Pro";
const WEIGHTS: [number, number][] = [
  [400, BeVietnamPro_400Regular],
  [500, BeVietnamPro_500Medium],
  [600, BeVietnamPro_600SemiBold],
  [700, BeVietnamPro_700Bold],
];

/** Self-hosted font faces (no third-party request) applied to every element of the page. */
export function installAppFont(): void {
  if (typeof document === "undefined" || document.getElementById("app-font"))
    return;
  const faces = WEIGHTS.map(
    ([weight, module]) =>
      `@font-face{font-family:'${FAMILY}';font-weight:${weight};font-display:swap;` +
      `src:url('${Asset.fromModule(module).uri}') format('truetype')}`,
  ).join("");
  const style = document.createElement("style");
  style.id = "app-font";
  // Inputs show focus through their own border, so drop the browser outline.
  style.textContent =
    `${faces}body,body *{font-family:'${FAMILY}',system-ui,sans-serif!important}` +
    "input:focus,textarea:focus{outline:none!important}";
  document.head.appendChild(style);
}

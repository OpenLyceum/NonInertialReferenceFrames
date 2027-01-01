/**
 * describePuck.ts
 *
 * Says where a puck is in both frames, in meters from the center of the turntable.
 */

import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";
import type { PuckSlide } from "../model/PuckSlide.js";
import { formatSigned } from "./formatSigned.js";

export function describePuckPlace(slide: PuckSlide, time: number): string {
  const ground = slide.groundPositionAt(time);
  const disk = slide.diskPositionAt(time);
  return StringUtils.fillIn(StringManager.getInstance().getCommonA11yStrings().puckPlacePatternStringProperty.value, {
    groundX: formatSigned(ground.x, 2),
    groundY: formatSigned(ground.y, 2),
    diskX: formatSigned(disk.x, 2),
    diskY: formatSigned(disk.y, 2),
  });
}

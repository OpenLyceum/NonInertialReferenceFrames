/**
 * FramesScreenView.ts
 *
 * The layout every screen shares: two views of the same motion, a graph and time
 * controls on the left, and a control panel on the right.
 */

import { Node } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import { PLAY_AREA_WIDTH, SCREEN_VIEW_MARGIN } from "../../NonInertialReferenceFramesConstants.js";
import type { RunClock } from "../model/RunClock.js";
import { createRunTimeControl } from "./createRunTimeControl.js";
import { createBackground, createResetAllButton } from "./createScreenControls.js";
import { GraphNode, type GraphSpec } from "./GraphNode.js";

const GRAPH_GAP = 9;

export type FramesScreenContent = {
  /** The two views, already placed relative to each other, with their top left at the origin. */
  readonly windows: Node[];
  /** Things in the views that the student moves, in traversal order. */
  readonly handles?: Node[];
  readonly graph: GraphSpec;
  /** What to say after a step: where things are in both frames. */
  readonly createPlacesResponse: () => string;
  /** What to say when the motion is over. */
  readonly createFinishedResponse: () => string;
  readonly controlPanel: Node & { readonly focusOrder: Node[] };
};

export class FramesScreenView extends ScreenView {
  protected constructor(
    model: { readonly clock: RunClock; reset: () => void },
    content: FramesScreenContent,
    options: ScreenViewOptions,
  ) {
    super(options);
    const a11y = StringManager.getInstance().getCommonA11yStrings();
    const { controlPanel } = content;

    const windows = new Node({ x: SCREEN_VIEW_MARGIN, y: SCREEN_VIEW_MARGIN, children: content.windows });

    const graph = new GraphNode(content.graph, model.clock);
    graph.x = SCREEN_VIEW_MARGIN;
    graph.y = windows.bottom + GRAPH_GAP;

    const timeControl = createRunTimeControl(model.clock, content.createPlacesResponse, content.createFinishedResponse);
    timeControl.centerX = SCREEN_VIEW_MARGIN + PLAY_AREA_WIDTH / 2;
    timeControl.bottom = this.layoutBounds.maxY - SCREEN_VIEW_MARGIN / 2;

    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const resetAllButton = createResetAllButton(
      this.layoutBounds,
      a11y.resetAllHelpStringProperty,
      a11y.resetAllStringProperty,
      () => {
        this.interruptSubtreeInput();
        model.reset();
      },
    );

    for (const node of [
      createBackground(this.layoutBounds),
      windows,
      graph,
      timeControl,
      controlPanel,
      resetAllButton,
    ]) {
      this.addChild(node);
    }
    this.addChild(
      new Node({ pdomOrder: [...(content.handles ?? []), ...controlPanel.focusOrder, timeControl, resetAllButton] }),
    );
  }
}

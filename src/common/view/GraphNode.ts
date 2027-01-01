/**
 * GraphNode.ts
 *
 * A graph of one or two quantities against time, drawn as the motion unfolds so
 * that it gives nothing away beforehand.
 */

import { DerivedProperty, Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { type Range, toFixed } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { type Color, HBox, Line, Node, Path, Rectangle, Text } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import NonInertialReferenceFramesColors from "../../NonInertialReferenceFramesColors.js";
import { FONTS, PLAY_AREA_WIDTH, TITLE_HEIGHT } from "../../NonInertialReferenceFramesConstants.js";
import type { RunClock } from "../model/RunClock.js";
import { createText } from "./createText.js";
import { formatSigned } from "./formatSigned.js";

const LEFT_MARGIN = 32;
const CHART_WIDTH = PLAY_AREA_WIDTH - LEFT_MARGIN;
const CHART_HEIGHT = 84;
const SAMPLES = 120;
/** From the bottom of the chart down to the name of its time axis. */
const TIME_LABEL_DROP = 19;

const TICK_LABEL_OPTIONS = { font: FONTS.SMALL, fill: NonInertialReferenceFramesColors.textColorProperty };

/** Ends the time axis can have (s), each with the space between its ticks (s). */
const TIME_AXES = [
  { max: 1, tick: 0.1 },
  { max: 2, tick: 0.25 },
  { max: 4, tick: 0.5 },
  { max: 8, tick: 1 },
] as const;
type TimeAxis = (typeof TIME_AXES)[number];
const LONGEST_AXIS: TimeAxis = TIME_AXES[3];

type GraphSeries = {
  /** Shown beside the title; leave out when the title says it all. */
  readonly name?: TReadOnlyProperty<string>;
  readonly color: TReadOnlyProperty<Color>;
  readonly valueAtProperty: TReadOnlyProperty<(time: number) => number>;
};

export type GraphSpec = {
  readonly title: TReadOnlyProperty<string>;
  readonly series: readonly GraphSeries[];
  /** Length of the motion (s). */
  readonly durationProperty: TReadOnlyProperty<number>;
  readonly valueAxisProperty: TReadOnlyProperty<ValueAxis>;
};

type ValueAxis = {
  /** Curves are cut off where they leave this range. */
  readonly range: Range;
  /** Space between horizontal grid lines. */
  readonly tick: number;
};

function viewY(value: number, range: Range): number {
  return ((range.max - value) / range.getLength()) * CHART_HEIGHT;
}

function replaceLabels(parent: Node, labels: Node[]): void {
  const oldLabels = parent.children;
  parent.children = labels;
  for (const label of oldLabels) {
    label.dispose();
  }
}

/** Lives as long as its screen, so it has no dispose. */
export class GraphNode extends Node {
  public constructor(spec: GraphSpec, clock: RunClock) {
    super();
    const { series, valueAxisProperty } = spec;
    const timeProperty = clock.timer.timeProperty;
    const axisProperty: TReadOnlyProperty<TimeAxis> = new DerivedProperty(
      [spec.durationProperty],
      (duration) => TIME_AXES.find(({ max }) => max >= duration) ?? LONGEST_AXIS,
    );

    const rows = new Path(null, { stroke: NonInertialReferenceFramesColors.graphGridColorProperty });
    const rowLabels = new Node();
    const zeroLine = new Line(0, 0, CHART_WIDTH, 0, {
      stroke: NonInertialReferenceFramesColors.graphAxisColorProperty,
    });
    spec.valueAxisProperty.link(({ range, tick }) => {
      const shape = new Shape();
      const labels: Node[] = [];
      for (let value = Math.ceil(range.min / tick) * tick; value <= range.max; value += tick) {
        const y = viewY(value, range);
        shape.moveTo(0, y).lineTo(CHART_WIDTH, y);
        labels.push(new Text(formatSigned(value, 1), { ...TICK_LABEL_OPTIONS, right: -5, centerY: y }));
      }
      rows.shape = shape;
      replaceLabels(rowLabels, labels);
      zeroLine.y = viewY(0, range);
    });

    const columns = new Path(null, { stroke: NonInertialReferenceFramesColors.graphGridColorProperty });
    const columnLabels = new Node();
    axisProperty.link(({ max, tick }) => {
      const shape = new Shape();
      const labels: Node[] = [];
      for (let i = 0; i * tick <= max; i++) {
        const x = (i * tick * CHART_WIDTH) / max;
        shape.moveTo(x, 0).lineTo(x, CHART_HEIGHT);
        labels.push(
          new Text(toFixed(i * tick, tick === 0.25 ? 2 : 1), {
            ...TICK_LABEL_OPTIONS,
            centerX: x,
            top: CHART_HEIGHT + 6,
          }),
        );
      }
      columns.shape = shape;
      replaceLabels(columnLabels, labels);
    });

    const curves = series.map(({ color, valueAtProperty }) => {
      const curve = new Path(null, {
        stroke: color,
        lineWidth: 2.5,
        lineJoin: "round",
        // A little larger than the chart, so that a curve along its edge keeps its full width.
        clipArea: Shape.rect(0, -2, CHART_WIDTH, CHART_HEIGHT + 4),
      });
      Multilink.multilink(
        [valueAtProperty, timeProperty, axisProperty, valueAxisProperty],
        (valueAt, time, { max }, { range }) => {
          const shape = new Shape().moveTo(0, viewY(valueAt(0), range));
          for (let i = 1; i <= SAMPLES && time > 0; i++) {
            const t = (i * time) / SAMPLES;
            shape.lineTo((t * CHART_WIDTH) / max, viewY(valueAt(t), range));
          }
          curve.shape = shape;
        },
      );
      return curve;
    });

    const legend = new HBox({
      spacing: 16,
      children: series.flatMap(({ name, color }) =>
        name
          ? [
              new HBox({
                spacing: 5,
                children: [new Line(0, 0, 16, 0, { stroke: color, lineWidth: 3 }), createText(name, 150)],
              }),
            ]
          : [],
      ),
    });
    const timeLabel = createText(StringManager.getInstance().getCommonStrings().timeStringProperty, 200, {
      font: FONTS.SMALL,
    });
    timeLabel.localBoundsProperty.link(() => {
      timeLabel.right = PLAY_AREA_WIDTH;
      timeLabel.top = TITLE_HEIGHT + CHART_HEIGHT + TIME_LABEL_DROP;
    });
    const title = createText(spec.title, PLAY_AREA_WIDTH / 2, { font: FONTS.TITLE, left: 0, top: 0 });
    legend.localBoundsProperty.link(() => {
      legend.right = PLAY_AREA_WIDTH;
      legend.top = 0;
    });

    this.children = [
      title,
      legend,
      timeLabel,
      new Node({
        x: LEFT_MARGIN,
        y: TITLE_HEIGHT,
        children: [
          new Rectangle(0, 0, CHART_WIDTH, CHART_HEIGHT, {
            fill: NonInertialReferenceFramesColors.windowBackgroundColorProperty,
          }),
          columns,
          rows,
          zeroLine,
          rowLabels,
          columnLabels,
          ...curves,
        ],
      }),
    ];
  }
}

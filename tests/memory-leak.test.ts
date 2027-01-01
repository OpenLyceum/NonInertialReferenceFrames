/**
 * Memory-leak regression suite (fleet standard).
 *
 * List every model/view object that links Properties, adds listeners, or owns child
 * nodes, with a factory that builds a fresh instance. The shared harness in
 * tests/helpers/memoryLeak.ts (template-owned) checks that each one is garbage
 * collected after dispose() and leaves no survivors across repeated cycles
 * (idempotentDispose: true also checks a second dispose()). Add sim-specific leak
 * tests below using forceGC().
 */

import { NumberProperty } from "scenerystack/axon";
import { ChoiceCheck } from "../src/common/model/ChoiceCheck.js";
import { RunClock } from "../src/common/model/RunClock.js";
import { TimeModel } from "../src/common/TimeModel.js";
import { TargetModel } from "../src/target/model/TargetModel.js";
import { TrainModel } from "../src/train/model/TrainModel.js";
import { TurntableModel } from "../src/turntable/model/TurntableModel.js";
import { describeDisposalLeaks } from "./helpers/memoryLeak.js";

describeDisposalLeaks([
  { name: "TimeModel", create: () => new TimeModel(), idempotentDispose: true },
  { name: "ChoiceCheck", create: () => new ChoiceCheck<string>("a") },
  { name: "RunClock", create: () => new RunClock(new NumberProperty(1)) },
  { name: "TrainModel", create: () => new TrainModel() },
  { name: "TurntableModel", create: () => new TurntableModel() },
  { name: "TargetModel", create: () => new TargetModel() },
]);

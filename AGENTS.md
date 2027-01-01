# AGENTS.md — Non-Inertial Reference Frames

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).
Physics for educators: [doc/model.md](doc/model.md). Architecture, design decisions and test coverage: [doc/implementation-notes.md](doc/implementation-notes.md).

## Project

Non-Inertial Reference Frames (`non-inertial-reference-frames`) has three screens: Train, Turntable, and Target. Each shows one motion twice, from the ground and from a frame that accelerates.

## Key files

| File | Purpose |
|---|---|
| `src/NonInertialReferenceFramesConstants.ts` | Ranges, defaults and sizes |
| `src/common/model/PuckSlide.ts` | Exact motion of a puck on a turntable, in both frames |
| `src/common/model/RunClock.ts` | Time since the release; starts, stops and announces a run |
| `src/common/view/FramesScreenView.ts` | Layout shared by all three screens |
| `src/common/view/diskViews.ts` | The turntable from the ground and from itself |
| `src/common/view/motionNodes.ts` | Ball or puck, trail, force arrows, legend |
| `src/common/view/GraphNode.ts` | Graph against time, drawn as the motion unfolds |
| `src/train/model/CarriageDrop.ts` | Exact motion of the falling ball, in both frames |
| `src/target/model/PredictedPath.ts` | Path with the centrifugal and Coriolis forces each on or off |
| `src/target/model/Throw.ts` | Catch, closest approach and length of a throw |

## Testing

Run the unit and leak tests with `npm test`, and fuzz with a few seeds: `FUZZ_SEED=n FUZZ_PORT=<free port> npm run test:fuzz:quick`.

## Accessibility

- On Train and Turntable the result stays out of the panel and the screen summary until the motion is over.
- On Target the predicted path is always visible, so its distance from the receiver is always in the summary, and it is spoken after every change of the throw or the prediction.

## Traps

- **Launch velocities are measured on the turntable.** `PuckSlide` adds the velocity of the turntable under the launch point to get the velocity over the ground.
- **Model y points up, and positive rotation is counterclockwise.** Node rotation is clockwise, hence the minus sign in `diskViews.ts`.
- **"Veers right" is judged at the launch.** Later on, the centrifugal force can bend the path as well.
- **Target has a smaller rotation range than Turntable.** At higher rates some places of the receiver cannot be reached. `TargetModel.test.ts` checks that all can.
- **A throw can come close to rest over the ground,** and then it never leaves the turntable. `MAX_THROW_TIME` ends it.
- The Simulation preferences tab is empty; `NonInertialReferenceFramesPreferencesNode` gives its content 1 × 1 bounds so keyboard focus highlights do not assert.

## Compliance carve-outs

None yet.

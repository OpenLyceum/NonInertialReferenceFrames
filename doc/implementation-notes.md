# Implementation notes — Non-Inertial Reference Frames

Developer-facing notes for `non-inertial-reference-frames`. The physics and every configured number are described for educators in
[model.md](model.md).

## Architecture

```
src/
  common/model/    PuckSlide (turntable motion in both frames), RunClock, ChoiceCheck
  common/view/     FramesScreenView and its parts: windows, turntable, trails, arrows, graph, time controls
  train/           TrainModel, CarriageDrop; platform and train views, prediction of the landing
  turntable/       TurntableModel; prediction of the veer, force arrows, mark on the turntable
  target/          TargetModel, Throw, PredictedPath; movable receiver, aim, forces counted in the prediction
```

- Each screen has one immutable motion object (`CarriageDrop`, `PuckSlide` or `Throw`), derived from its controls. Both views, the graph and the
  descriptions read positions from it at the clock's time, so the frames cannot drift apart.
- Each screen has a `*Descriptions.ts` module for the text that the panel, the spoken responses and the summary share.

## Key design decisions

- **No integrator.** Every motion has a closed form, including the two predictions that leave out one force. Stepping backward and slow
  motion need no history, and differences between prediction and throw are never numerical error.
- **Shared clock.** `RunClock` clamps the time to the run, stops at its end, and emits `finishedEmitter` only after all derived
  Properties are up to date, so the spoken result is complete.
- **Predictions are kept honest.** On Train and Turntable the choice is submitted when the motion starts, by Play or by a step button. Changing a
  setting withdraws it and rewinds. Curves and trails are drawn only up to the present time.
- **Changing the prediction on Target does not rewind,** so that students can try the force boxes against a finished throw.
- **Dots on the trails** mark equal intervals of time, to compare the two views moment by moment.
- **Lifetime.** View nodes live as long as the sim and have no `dispose`. The models define one and are in the leak suite.

## Testing

- `tests/common/model/PuckSlide.test.ts` checks Newton's second law on the turntable, with both inertial forces, by finite differences.
- `tests/train/model` checks the landing point, the straight path in the carriage and the locked prediction.
- `tests/turntable/model` compares the named veer with the actual displacement for every rotation and launch.
- `tests/target/model` checks each of the four predicted paths against its own equation of motion, the closest approach, and that every
  place of the receiver can be reached at every rotation.
- `tests/common/model/RunClock.test.ts` covers the start, end, steps and slow motion. `tests/memory-leak.test.ts` covers the models.
- Fuzz with a free port: `FUZZ_SEED=n FUZZ_PORT=5299 npm run test:fuzz:quick`.

# Model — Non-Inertial Reference Frames

Educator-facing description of what this simulation models. For the code, see
[implementation-notes.md](implementation-notes.md).

## Overview

Newton's second law holds as it stands only in an inertial frame. Seen from an accelerating train or a turntable, objects
change their motion although nothing pushes them. Students should leave able to

- describe the same motion from two frames, and say which quantities differ;
- explain where a ball lands in an accelerating train without any force on it but gravity;
- predict which way a path bends on a turntable, and that it reverses with the rotation;
- say what the centrifugal and Coriolis forces do for a prediction, and why nobody on the ground needs them.

The simulation calls them *inertial forces*. Many textbooks say *fictitious forces* or *pseudo-forces*.

## Physics

**Train.** The ball is let go at time 0, when the train moves at speed u with acceleration a (positive forward).

- From the platform: x = u t and y = h − g t²/2, a parabola.
- From the train: x = −a t²/2 with the same y. This is a straight line, tilted by the angle whose tangent is a/g.
- It lands a h/g behind the release point if the train speeds up, and ahead of it if the train slows down. The speed u makes no difference.

In the train, this is the motion that gravity and an inertial force −a (per kilogram) would cause. A plumb line hangs along the same slope.

**Turntable.** The puck slides without friction, so from the ground it moves in a straight line at constant speed. Its launch
velocity is set on the turntable. Over the ground, the velocity of the turntable under the launch point is added to it. Seen from the
turntable, which turns at angular velocity ω, two forces (per kilogram) account for the motion:

- centrifugal, ω² r, outward from the center;
- Coriolis, 2 ω v, at right angles to the velocity v on the turntable: to the right for counterclockwise rotation, and to the left for clockwise.

## Quantities and units

| Quantity | Units | Range |
|---|---|---|
| Train acceleration | m/s² | −4 to 4 |
| Speed of the train at the release | m/s | 0 to 8 |
| Height of the fall | m | 2.2 (0.67 s) |
| Radius of the turntable | m | 2 |
| Rotation, Turntable screen | revolutions per minute | −20 to 20 |
| Rotation, Target screen | revolutions per minute | −10 to 10 |
| Launch speed on the turntable | m/s | 0.5 to 3 |
| Throw speed on the turntable | m/s | 1.5 to 4 |
| Aim, from the direction of the receiver | degrees | −60 to 60 |

Positive rotation and aim are counterclockwise.

## Train

Students predict where the ball lands in the carriage. The prediction is locked in when the ball is let go. The graph compares its forward
velocity in the two frames: constant over the platform, changing in the train.

## Turntable

The puck starts from the center or from the edge. Students predict to which side it *first* veers. At the launch the centrifugal
force is zero, or along the line of motion, so the Coriolis force alone decides. "Mark left on the turntable" draws the line
that an inky puck would leave, which shows that the curve is the straight path recorded on a surface that turns.

## Target

The thrower and the receiver both stand on the turntable. A dashed line predicts the path, with each inertial force counted only
if its box is checked. The receiver catches a puck whose center comes within 0.15 m.

| Counted | Predicted path |
|---|---|
| neither | a straight line |
| centrifugal only | bends away from the center |
| Coriolis only | part of a circle |
| both | the real path |

The graph shows how far apart the predicted and real pucks are at each moment. Every place of the receiver can be reached at every rotation.

## Simplifications and assumptions

- No friction or air resistance, and the puck is a point. It slides and does not roll.
- The train's acceleration is constant, and a train that slows down through zero starts to move backward.
- The ground is treated as an inertial frame. Earth's own rotation is left out.
- A throw that has not left the turntable after 5 s ends there.
- Arrows show forces per kilogram.

## References

- J. R. Taylor, *Classical Mechanics*, chapter 9 (mechanics in noninertial frames).
- D. Kleppner and R. Kolenkow, *An Introduction to Mechanics*, 2nd ed., chapter 9 (noninertial systems and fictitious forces).

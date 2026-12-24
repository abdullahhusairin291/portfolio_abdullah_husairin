// The 3D scene publishes where the robot is on screen every frame; the speech bubble reads it,
// and writes back `talking` so the robot's mouth moves while it talks. While the voice speaks,
// `pulse` jumps to 1 on every spoken word and the scene lets it decay, so the mouth follows the words.

export type Side = "left" | "right" | "top" | "bottom";

export type RobotPose = {
  stage: number;
  // True once the cubes have finished travelling to this stage's head.
  settled: boolean;
  // Screen box of the head in CSS pixels.
  x: number;
  y: number;
  w: number;
  h: number;
  side: Side;
  // False where the head has no free space for a bubble (later sections on phones and tablets);
  // the robot then speaks its line without one.
  canTalk: boolean;
};

type Listener = (pose: RobotPose) => void;
const listeners = new Set<Listener>();

export const robotStore = {
  talking: false,
  speaking: false,
  pulse: 0,
  pose: null as RobotPose | null,
  publish(pose: RobotPose) {
    robotStore.pose = pose;
    listeners.forEach((l) => l(pose));
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

import { createSketch } from "@/core/createSketch";
import type { Controls } from "./controls";
import {
  calculateNextPosition,
  Lifespan,
  MovementRestrictions,
  Particle,
  ParticleEmitter,
} from "./Particle";
import { Vector } from "@/utils/Vector";

const GRAVITY = new Vector(0, 0.1);
const DAMPING = 1;
const MAX_VELOCITY = 40;
const VELOCITY_DELTA = 2;
const LIFESPAN = 100;
const PARTICLE_LENGTH_MULTIPLIER = 2;
const DISC_RADIUS = 250;
const PARTICLES_VELOCITY = 20;
const SPARKLES_ANGLE_DELTA = 0.15;
const PARTICLES_COUNT_LIMIT = 200;

export const factory = createSketch<Controls>(
  ({ p, getParam, getTime, getCanvasSize, createMemo, isSketchRunning }) => {
    const emitter = new ParticleEmitter(PARTICLES_COUNT_LIMIT);
    let prevMousePosition: Vector | undefined;

    const { trackedCanvasHeight, trackedCanvasWidth } = getCanvasSize();
    const particleRestrictions = createMemo({
      fn: (h, w) =>
        new MovementRestrictions({
          xBoundaries: [0, w],
          yBoundaries: [0, h],
          damping: DAMPING,
          maxVelocity: MAX_VELOCITY,
        }),
      deps: [trackedCanvasHeight, trackedCanvasWidth],
    });

    const spawnParticle = ({
      position,
      velocity,
      magnitudeDelta = 0,
      rotationDelta = 0,
    }: {
      position: Vector;
      velocity: Vector;
      magnitudeDelta?: number;
      rotationDelta?: number;
    }) => {
      emitter.emitParticle(
        new Particle({
          position,
          velocity: velocity.randomize(magnitudeDelta, rotationDelta),
          lifespan: new Lifespan({
            duration: LIFESPAN,
            bornAt: getTime(),
          }),
          mass: getParam("DIAMETER"),
        }),
      );
    };

    const spawnSparkles = ({
      position,
      direction,
    }: {
      position: Vector;
      direction: Vector;
    }) => {
      const rotationDelta = (p.PI * SPARKLES_ANGLE_DELTA) / 2;
      spawnParticle({
        velocity: direction.setMag((PARTICLES_VELOCITY * 3) / 4),
        position,
        magnitudeDelta: PARTICLES_VELOCITY / 4,
        rotationDelta,
      });
    };

    const renderDisk = (D: number) => {
      const R = D / 2;
      const count = 16;
      const stepLength = (p.TWO_PI * R) / 2 / count;
      const angle = p.HALF_PI / 6;

      p.push();
      {
        p.stroke("white");
        p.noFill();
        p.strokeWeight(1);
        p.translate(p.mouseX, p.mouseY);
        p.rotate(getTime() / 25);
        p.circle(0, 0, D / 8);

        for (let i = 0; i < count; i++) {
          p.rotate((p.TWO_PI / count) * i);

          p.push();
          {
            p.translate(0, -R);
            p.rotate(p.HALF_PI + angle);
            p.line(0, 0, 0, -stepLength);

            p.translate(0, -stepLength);
            p.rotate(p.QUARTER_PI * 1.1);
            p.line(0, 0, 0, -stepLength * 0.7);
            p.translate(0, -stepLength * 0.7);

            const d = stepLength * 0.6;
            const a = (-p.PI * 3.2) / 4;
            p.arc(-d / 2, 0, -d, -d, a, 0);

            p.translate((d / 2) * (p.cos(a) - 1), (p.sin(a) * d) / 2);
            p.rotate(p.HALF_PI + a);
            p.line(0, 0, -stepLength * 0.45, 0);
          }
          p.pop();
        }
      }
      p.pop();
    };

    const renderParticle = (particle: Particle, time: number) => {
      const age = particle.lifespan?.getAgeRatio(time);
      const color = p.lerpColor(p.color("yellow"), p.color("red"), age);
      color.setAlpha(255 * (1 - age));

      p.stroke(color);
      p.strokeWeight(particle.mass);
      p.beginShape();
      {
        p.vertex(particle.position.x, particle.position.y);
        const end = particle.position.add(
          particle.velocity.mult(PARTICLE_LENGTH_MULTIPLIER),
        );
        p.vertex(end.x, end.y);
      }
      p.endShape();

      if (isSketchRunning()) {
        calculateNextPosition(
          particle,
          [GRAVITY],
          particleRestrictions.getValue(),
        );
      }
    };

    return {
      setup: () => {
        p.noStroke();
      },
      draw: () => {
        const trace = getParam("TRACE");
        const time = getTime();

        p.background(0, 0, 0, (trace / 100) * 255);

        if (p.mouseIsPressed) {
          const currMousePosition = new Vector(p.mouseX, p.mouseY);
          prevMousePosition ??= currMousePosition;
          let velocity = currMousePosition.sub(prevMousePosition).mult(0.5);
          prevMousePosition = currMousePosition;

          if ((velocity?.mag() ?? 0) === 0) {
            velocity = Vector.random().mult(VELOCITY_DELTA);
          }

          spawnParticle({ position: currMousePosition, velocity });
        } else {
          prevMousePosition = undefined;
        }

        emitter.removeDeadParticles(time);

        const R = DISC_RADIUS / 2;
        const { canvasHeight, canvasWidth } = getCanvasSize();

        renderDisk(DISC_RADIUS);

        if (isSketchRunning()) {
          if (p.mouseX <= R) {
            const a = p.acos(p.mouseX / R);
            spawnSparkles({
              position: new Vector(0, p.mouseY - R * p.sin(a)),
              direction: new Vector(p.sin(a), -p.cos(a)),
            });
          }

          if (p.mouseX >= canvasWidth - R) {
            const a = p.acos((p.mouseX - canvasWidth) / R);
            spawnSparkles({
              position: new Vector(canvasWidth, p.mouseY + R * p.sin(a)),
              direction: new Vector(-p.sin(a), -p.cos(a)),
            });
          }

          if (p.mouseY <= R) {
            const a = p.asin(p.mouseY / R);
            spawnSparkles({
              position: new Vector(p.mouseX + R * p.cos(a), 0),
              direction: new Vector(p.sin(a), -p.cos(a)),
            });
          }

          if (p.mouseY >= canvasHeight - R) {
            const a = p.asin((p.mouseY - canvasHeight) / R);
            spawnSparkles({
              position: new Vector(p.mouseX - R * p.cos(a), canvasHeight),
              direction: new Vector(p.sin(a), p.cos(a)),
            });
          }
        }

        p.push();
        {
          emitter.particles.forEach((prt) => renderParticle(prt, time));
        }
        p.pop();
      },
    };
  },
);

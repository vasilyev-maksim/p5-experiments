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

// const GRAVITY = new Vector(0, 0.1);
const DAMPING = 0;
const MAX_VELOCITY = 40;
// const VELOCITY_DELTA = 2;
const PARTICLE_LENGTH_MULTIPLIER = 2;
const PARTICLES_VELOCITY = 20;
const SPARKLES_ANGLE_DELTA = 0.15;
const PARTICLES_COUNT_LIMIT = 10000;

export const factory = createSketch<Controls>(
  ({ p, getParam, getTime, getCanvasSize, createMemo, isSketchRunning }) => {
    const emitter = new ParticleEmitter(PARTICLES_COUNT_LIMIT, getTime);
    // let prevMousePosition: Vector | undefined;
    const { trackedCanvasHeight, trackedCanvasWidth } = getCanvasSize();

    const bounceRestrictions = createMemo({
      fn: (h, w) =>
        new MovementRestrictions({
          xBoundaries: [0, w],
          yBoundaries: [0, h],
          maxVelocity: MAX_VELOCITY,
          onBoundaryCrossed: ({ particle, xCross, yCross }) => {
            if (xCross) {
              particle.position.x = Math.min(
                Math.max(
                  particle.position.x,
                  particle.restrictions!.xBoundaries[0],
                ),
                particle.restrictions!.xBoundaries[1],
              );
              particle.velocity.x *= -DAMPING;
            }

            if (yCross) {
              particle.position.y = Math.min(
                Math.max(
                  particle.position.y,
                  particle.restrictions!.yBoundaries[0],
                ),
                particle.restrictions!.yBoundaries[1],
              );
              particle.velocity.y *= -DAMPING;
            }
          },
        }),
      deps: [trackedCanvasHeight, trackedCanvasWidth],
    });

    const noBounceRestrictions = createMemo({
      fn: (h, w) =>
        new MovementRestrictions({
          xBoundaries: [0, w],
          yBoundaries: [0, h],
          maxVelocity: MAX_VELOCITY,
          onBoundaryCrossed: ({ particle }) => {
            particle.lifespan.kill();
          },
        }),
      deps: [trackedCanvasHeight, trackedCanvasWidth],
    });

    const spawnParticle = ({
      position,
      velocity,
      magnitudeDelta = 0,
      rotationDelta = 0,
      frequency,
      restrictions,
    }: {
      position: Vector;
      velocity: Vector;
      magnitudeDelta?: number;
      rotationDelta?: number;
      frequency?: number;
      restrictions?: MovementRestrictions;
    }) => {
      const particle = new Particle({
        position,
        velocity: velocity.randomize(magnitudeDelta, rotationDelta),
        lifespan: new Lifespan({
            duration: getParam("PARTICLE_LIFETIME"),
          bornAt: getTime(),
        }),
        mass: getParam("DIAMETER"),
        restrictions,
      });

      emitter.emitParticle(particle, frequency);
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
        restrictions: bounceRestrictions.getValue(),
      });
    };

    const spawnRotatingCircleOfParticles = ({
      radius,
      frequency,
      velocityMag,
      rotationDirection,
      sectorCount,
    }: {
      radius: number;
      frequency: number;
      velocityMag: number;
      rotationDirection: 1 | -1;
      sectorCount: number;
    }) => {
      const { canvasHeight, canvasWidth } = getCanvasSize();
      const basePosition = new Vector(canvasWidth / 2, canvasHeight / 2);

      for (let i = 0; i < sectorCount; i++) {
        const angle = (i * p.TWO_PI) / sectorCount + getTime() / 25;
        const vec = new Vector(p.cos(angle), p.sin(angle));
        const position = basePosition.add(vec.setMag(radius / 2));
        const velocity = vec
          .rotate(p.HALF_PI * rotationDirection)
          .mult(velocityMag);

        spawnParticle({
          position,
          velocity,
          frequency,
          restrictions: noBounceRestrictions.getValue(),
        });
      }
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
    };

    const renderSaw = (diameter: number) => {
      const radius = diameter / 2;
      const count = 16;
      const stepLength = (p.TWO_PI * radius) / 2 / count;
      const angle = p.HALF_PI / 6;

      p.push();
      {
        p.stroke("white");
        p.noFill();
        p.strokeWeight(1);
        p.translate(p.mouseX, p.mouseY);
        p.rotate(getTime() / 25);
        p.circle(0, 0, diameter / 8);

        for (let i = 0; i < count; i++) {
          p.rotate((p.TWO_PI / count) * i);

          p.push();
          {
            p.translate(0, -radius);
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

    return {
      setup: () => {
        p.noStroke();
      },
      draw: () => {
        const trace = getParam("TRACE");
        const time = getTime();
        // const currMousePosition = new Vector(p.mouseX, p.mouseY);

        p.background(0, 0, 0, (trace / 100) * 255);

        // if (p.mouseIsPressed) {
        //   prevMousePosition ??= currMousePosition;
        //   let velocity = currMousePosition.sub(prevMousePosition).mult(0.5);
        //   prevMousePosition = currMousePosition;

        //   if ((velocity?.mag() ?? 0) === 0) {
        //     velocity = Vector.random().mult(VELOCITY_DELTA);
        //   }

        //   spawnParticle({ position: currMousePosition, velocity });
        // } else {
        //   prevMousePosition = undefined;
        // }

        emitter.removeDeadParticles(time);

        const baseRadius = getParam("BASE_RADIUS");
        const circleCount = getParam("CIRCLE_COUNT");
        const velocityMag = getParam("PARTICLE_VELOCITY");
        const frequency = getParam("FREQUENCY");
        const sectorCount = 16;
        // const R = baseRadius / 2;
        // const { canvasHeight, canvasWidth } = getCanvasSize();

        // renderDisk(DISC_RADIUS);
        for (let i = 0; i < circleCount; i++) {
          spawnRotatingCircleOfParticles({
            radius: baseRadius * (i + 1),
            frequency,
            velocityMag,
            rotationDirection: i % 2 === 0 ? -1 : 1,
            sectorCount,
          });
        }

        // spawnRotatingCircleOfParticles({
        //   radius: DISC_RADIUS * 3,
        //   frequency: 6,
        //   velocityMag: 10,
        //   rotationDirection: -1,
        //   sectorCount: 16,
        // });

        // if (isSketchRunning()) {
        //   if (p.mouseX <= R) {
        //     const a = p.acos(p.mouseX / R);
        //     spawnSparkles({
        //       position: new Vector(0, p.mouseY - R * p.sin(a)),
        //       direction: new Vector(p.sin(a), -p.cos(a)),
        //     });
        //   }

        //   if (p.mouseX >= canvasWidth - R) {
        //     const a = p.acos((p.mouseX - canvasWidth) / R);
        //     spawnSparkles({
        //       position: new Vector(canvasWidth, p.mouseY + R * p.sin(a)),
        //       direction: new Vector(-p.sin(a), -p.cos(a)),
        //     });
        //   }

        //   if (p.mouseY <= R) {
        //     const a = p.asin(p.mouseY / R);
        //     spawnSparkles({
        //       position: new Vector(p.mouseX + R * p.cos(a), 0),
        //       direction: new Vector(p.sin(a), -p.cos(a)),
        //     });
        //   }

        //   if (p.mouseY >= canvasHeight - R) {
        //     const a = p.asin((p.mouseY - canvasHeight) / R);
        //     spawnSparkles({
        //       position: new Vector(p.mouseX - R * p.cos(a), canvasHeight),
        //       direction: new Vector(p.sin(a), p.cos(a)),
        //     });
        //   }
        // }

        p.push();
        {
          emitter.particles.forEach((particle) => {
            renderParticle(particle, time);

            if (isSketchRunning()) {
              calculateNextPosition(particle, []);
            }
          });
        }
        p.pop();
      },
    };
  },
);

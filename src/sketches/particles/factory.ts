import { createSketch } from "@/core/createSketch";
import type { Controls } from "./controls";
import { Lifespan, MovementRestrictions, Particle } from "./Particle";
import { Vector } from "@/utils/Vector";

const GRAVITY = new Vector(0, 0.1);
// const INERTIA = new Vector(0, 0);
const DAMPING = 1;
const MAX_VELOCITY = 40;
const VELOCITY_DISPERSION = 2;
const LIFESPAN = 100;
const PARTICLE_LENGTH_MULTIPLIER = 2;
const BODY_RADIUS = 100;
const BODY_VELOCITY = 10;
const PARTICLES_VELOCITY = 20;
const PARTICELS_COUNT_LIMIT = 200;

export const factory = createSketch<Controls>(
  ({ p, getParam, getTime, getCanvasSize, createMemo, isSketchRunning }) => {
    let particles: Particle[] = [];
    let prevMousePosition: Vector | undefined;
    const disc = new Particle();

    const { trackedCanvasHeight, trackedCanvasWidth } = getCanvasSize();
    const particleRestrictions = createMemo({
      fn: (h, w) =>
        new MovementRestrictions([0, w], [0, h], DAMPING, MAX_VELOCITY),
      deps: [trackedCanvasHeight, trackedCanvasWidth],
    });
    const bodyRestrictions = createMemo({
      fn: (h, w) =>
        new MovementRestrictions(
          [BODY_RADIUS, w - BODY_RADIUS],
          [BODY_RADIUS, h - BODY_RADIUS],
          1,
          BODY_VELOCITY,
        ),
      deps: [trackedCanvasHeight, trackedCanvasWidth],
    });

    const spawnParticle = (position: Vector, velocity?: Vector) => {
      if (particles.length > PARTICELS_COUNT_LIMIT) return;

      if ((velocity?.mag() ?? 0) === 0) {
        velocity = new Vector(
          p.random(-VELOCITY_DISPERSION, VELOCITY_DISPERSION),
          p.random(-VELOCITY_DISPERSION, VELOCITY_DISPERSION),
        );
      }

      const particle = new Particle();
      particle.position = position;
      particle.velocity = velocity!;
      particle.lifespan = new Lifespan(LIFESPAN, getTime());
      particle.mass = getParam("DIAMETER");
      // particle.mass = p.random(2, 10);

      particles.push(particle);
    };

    const spawnMultipleParticles = (
      count: number,
      position: Vector,
      direction: Vector,
      randomness: number,
    ) => {
      const maxAngleDelta = (p.PI * randomness) / 2;
      for (let i = 0; i < count; i++) {
        spawnParticle(
          position,
          direction
            ?.rotate(p.random(-maxAngleDelta, maxAngleDelta))
            .setMag(p.random(PARTICLES_VELOCITY / 2, PARTICLES_VELOCITY)),
        );
      }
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

    return {
      setup: () => {
        p.noStroke();

        const r = bodyRestrictions.getValue();

        disc.mass = BODY_RADIUS;
        disc.position = new Vector(
          p.random(...r.xRange),
          p.random(...r.yRange),
        );
        disc.velocity = new Vector(p.random(0, 1), p.random(0, 1)).setMag(
          BODY_VELOCITY,
        );
      },
      draw: () => {
        const trace = getParam("TRACE");
        const time = getTime();

        p.background(0, 0, 0, (trace / 100) * 255);

        if (p.mouseIsPressed) {
          const currMousePosition = new Vector(p.mouseX, p.mouseY);
          prevMousePosition ??= currMousePosition;
          const velocity = currMousePosition.sub(prevMousePosition).mult(0.5);
          prevMousePosition = currMousePosition;

          spawnParticle(currMousePosition, velocity);
        } else {
          prevMousePosition = undefined;
        }

        particles = particles.filter((x) => !x.lifespan?.isDead(time));

        const D = 250;
        const R = D / 2;
        const { canvasHeight, canvasWidth } = getCanvasSize();

        renderDisk(D);
        if (isSketchRunning()) {
          if (p.mouseX <= R) {
            const a = p.acos(p.mouseX / R);
            spawnMultipleParticles(
              1,
              new Vector(0, p.mouseY - R * p.sin(a)),
              new Vector(p.sin(a), -p.cos(a)),
              0.15,
            );
          }

          if (p.mouseX >= canvasWidth - R) {
            const a = p.acos((p.mouseX - canvasWidth) / R);
            spawnMultipleParticles(
              1,
              new Vector(canvasWidth, p.mouseY + R * p.sin(a)),
              new Vector(-p.sin(a), -p.cos(a)),
              0.15,
            );
          }

          if (p.mouseY <= R) {
            const a = p.asin(p.mouseY / R);
            spawnMultipleParticles(
              1,
              new Vector(p.mouseX + R * p.cos(a), 0),
              new Vector(p.sin(a), -p.cos(a)),
              0.15,
            );
          }

          if (p.mouseY >= canvasHeight - R) {
            const a = p.asin((p.mouseY - canvasHeight) / R);
            spawnMultipleParticles(
              1,
              new Vector(p.mouseX - R * p.cos(a), canvasHeight),
              new Vector(p.sin(a), p.cos(a)),
              0.15,
            );
          }
        }

        // p.circle(D, D, 10);

        p.push();
        {
          p.noFill();
          p.stroke("purple");
          p.strokeWeight(20);

          // if (isSketchRunning()) {
          //   disc.applyForce(
          //     INERTIA,
          //     bodyRestrictions.getValue(),
          //     (bumpDirection, bounceDirection, prt) => {
          //       const bumpPoint = prt.position.add(
          //         bumpDirection.setMag(BODY_RADIUS),
          //       );
          //       spawnMultipleParticles(20, bumpPoint, bounceDirection, 0.5);
          //     },
          //   );
          // }

          // p.circle(disc.position.x, disc.position.y, disc.mass * 2);

          particles.forEach((prt) => {
            const age = prt.lifespan?.getAge(time);
            const color = p.lerpColor(p.color("yellow"), p.color("red"), age);
            color.setAlpha(255 * (1 - age));

            p.stroke(color);
            p.strokeWeight(prt.mass);
            p.beginShape();
            {
              p.vertex(prt.position.x, prt.position.y);
              const end = prt.position.add(
                prt.velocity.mult(PARTICLE_LENGTH_MULTIPLIER),
              );
              p.vertex(end.x, end.y);
            }
            p.endShape();

            if (isSketchRunning()) {
              prt.applyForce(
                GRAVITY,
                particleRestrictions.getValue(),
                // (bumpDirection, bounceDirection, prt) => {
                //   if (prt.lifespan.getAge(time) < 0.5) return;
                //   prt.lifespan.killed = true;
                //   spawnMultipleParticles(2, prt.position, bounceDirection, 0.5);
                // },
              );
            }
          });
        }
        p.pop();

        p.fill("white");
        // p.text(particles.length, 10, 20);
      },
    };
  },
);

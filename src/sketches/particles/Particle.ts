import { noop } from "@/utils/misc";
import { Vector } from "@/utils/Vector";

export class Particle {
  public position: Vector;
  public velocity: Vector;
  public lifespan: Lifespan;
  public mass: number;
  public restrictions?: MovementRestrictions;
  public antiParticle: boolean;

  public constructor({
    position,
    velocity,
    lifespan,
    mass,
    restrictions,
    antiParticle,
  }: {
    position?: Vector;
    velocity?: Vector;
    lifespan?: Lifespan;
    mass?: number;
    restrictions?: MovementRestrictions;
    antiParticle?: boolean;
  } = {}) {
    this.position = position ?? new Vector(0, 0);
    this.velocity = velocity ?? new Vector(0, 0);
    this.lifespan = lifespan ?? new Lifespan();
    this.mass = mass ?? 0;
    this.restrictions = restrictions;
    this.antiParticle = antiParticle ?? false;
  }
}

type BoundaryCrossHandler = (args: {
  boundaryCrossNormal: Vector;
  boundaryCrossTangent: Vector;
  xlCross: boolean;
  xrCross: boolean;
  ytCross: boolean;
  ybCross: boolean;
  xCross: boolean;
  yCross: boolean;
  particle: Particle;
}) => void;

export class MovementRestrictions {
  public xBoundaries: [number, number];
  public yBoundaries: [number, number];
  public maxVelocity: number;
  public onBoundaryCrossed: BoundaryCrossHandler;

  public constructor({
    xBoundaries,
    yBoundaries,
    maxVelocity,
    onBoundaryCrossed,
  }: {
    xBoundaries?: [number, number];
    yBoundaries?: [number, number];
    maxVelocity?: number;
    onBoundaryCrossed?: BoundaryCrossHandler;
  } = {}) {
    this.xBoundaries = xBoundaries ?? [0, 0];
    this.yBoundaries = yBoundaries ?? [0, 0];
    this.maxVelocity = maxVelocity ?? 0;
    this.onBoundaryCrossed = onBoundaryCrossed ?? noop;
  }
}

export class Lifespan {
  public killed = false;
  public duration: number;
  public bornAt: number;

  public constructor({
    duration = 0,
    bornAt = 0,
  }: {
    duration?: number;
    bornAt?: number;
  } = {}) {
    this.duration = duration;
    this.bornAt = bornAt;
  }

  public getAgeRatio(currentTime: number) {
    return this.duration > 0
      ? Math.min(1, (currentTime - this.bornAt) / this.duration)
      : 0;
  }

  public isDead(currentTime: number) {
    return this.killed || currentTime - this.bornAt > this.duration;
  }

  public kill() {
    this.killed = true;
  }
}

export function calculateNextPosition(particle: Particle, forces: Vector[]) {
  const resultingForce = forces.reduce(
    (acc, f) => acc.add(f),
    new Vector(0, 0),
  );
  const acceleration = resultingForce; // ignoring mass for now

  particle.velocity = particle.velocity.add(acceleration);
  particle.position = particle.position.add(particle.velocity);

  if (particle.restrictions) {
    particle.velocity = particle.velocity.constrainMag(
      0,
      particle.restrictions.maxVelocity,
    );

    const xlCross = particle.position.x < particle.restrictions.xBoundaries[0];
    const xrCross = particle.position.x > particle.restrictions.xBoundaries[1];
    const ytCross = particle.position.y < particle.restrictions.yBoundaries[0];
    const ybCross = particle.position.y > particle.restrictions.yBoundaries[1];
    const xCross = xlCross || xrCross;
    const yCross = ytCross || ybCross;

    if (xCross || yCross) {
      const boundaryCrossNormal = new Vector(
        xlCross ? -1 : xrCross ? 1 : 0,
        ytCross ? -1 : ybCross ? 1 : 0,
      );
      const boundaryCrossTangent = particle.velocity.normalize();

      particle.restrictions.onBoundaryCrossed({
        boundaryCrossNormal,
        boundaryCrossTangent,
        xlCross,
        xrCross,
        ytCross,
        ybCross,
        xCross,
        yCross,
        particle,
      });
    }
  }
}

export class ParticleEmitter {
  public particles: Particle[] = [];

  public constructor(
    public particlesLimit: number,
    private timeProvider: () => number,
  ) {}

  public emitParticle(particle: Particle, frequency: number = 1) {
    if (this.particles.length >= this.particlesLimit) return;
    if (this.timeProvider() % frequency !== 0) return;

    this.particles.push(particle);
  }

  public removeDeadParticles(time: number) {
    this.particles = this.particles.filter((x) => !x.lifespan?.isDead(time));
  }

  public removeAllParticles() {
    this.particles = [];
  }
}

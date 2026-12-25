import { Vector } from "@/utils/Vector";

export class Particle {
  public position: Vector;
  public velocity: Vector;
  public lifespan: Lifespan;
  public mass: number;

  public constructor({
    position,
    velocity,
    lifespan,
    mass,
  }: {
    position?: Vector;
    velocity?: Vector;
    lifespan?: Lifespan;
    mass?: number;
  } = {}) {
    this.position = position ?? new Vector(0, 0);
    this.velocity = velocity ?? new Vector(0, 0);
    this.lifespan = lifespan ?? new Lifespan();
    this.mass = mass ?? 0;
  }
}

export class MovementRestrictions {
  public xBoundaries: [number, number];
  public yBoundaries: [number, number];
  public damping: number;
  public maxVelocity: number;

  public constructor({
    xBoundaries,
    yBoundaries,
    damping,
    maxVelocity,
  }: {
    xBoundaries?: [number, number];
    yBoundaries?: [number, number];
    damping?: number;
    maxVelocity?: number;
  } = {}) {
    this.xBoundaries = xBoundaries ?? [0, 0];
    this.yBoundaries = yBoundaries ?? [0, 0];
    this.damping = damping ?? 0;
    this.maxVelocity = maxVelocity ?? 0;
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
}

export function calculateNextPosition(
  particle: Particle,
  forces: Vector[],
  restrictions: MovementRestrictions,
  onBoundaryCrossed?: (
    boundaryCrossNormal: Vector,
    boundaryCrossTangent: Vector,
    particle: Particle,
  ) => void,
) {
  const resultingForce = forces.reduce(
    (acc, f) => acc.add(f),
    new Vector(0, 0),
  );
  const acceleration = resultingForce; // ignoring mass for now

  const newVelocity = particle.velocity
    .add(acceleration)
    .constrainMag(0, restrictions.maxVelocity);
  const newPosition = particle.position.add(newVelocity);

  const xlCross = newPosition.x < restrictions.xBoundaries[0];
  const xrCross = newPosition.x > restrictions.xBoundaries[1];
  const ytCross = newPosition.y < restrictions.yBoundaries[0];
  const ybCross = newPosition.y > restrictions.yBoundaries[1];
  const xCross = xlCross || xrCross;
  const yCross = ytCross || ybCross;

  if (xCross) {
    newPosition.x = Math.min(
      Math.max(newPosition.x, restrictions.xBoundaries[0]),
      restrictions.xBoundaries[1],
    );
    newVelocity.x *= -restrictions.damping;
  }
  if (yCross) {
    newPosition.y = Math.min(
      Math.max(newPosition.y, restrictions.yBoundaries[0]),
      restrictions.yBoundaries[1],
    );
    newVelocity.y *= -restrictions.damping;
  }

  particle.position = newPosition;
  particle.velocity = newVelocity;

  if (xCross || yCross) {
    const boundaryCrossNormal = new Vector(
      xlCross ? -1 : xrCross ? 1 : 0,
      ytCross ? -1 : ybCross ? 1 : 0,
    );
    const boundaryCrossTangent = newVelocity.normalize();

    onBoundaryCrossed?.(boundaryCrossNormal, boundaryCrossTangent, particle);
  }
}

export class ParticleEmitter {
  public particles: Particle[] = [];

  public constructor(public particlesLimit: number) {}

  public emitParticle(particle: Particle) {
    if (this.particles.length > this.particlesLimit) return;

    this.particles.push(particle);
  }

  public removeDeadParticles(time: number) {
    this.particles = this.particles.filter((x) => !x.lifespan?.isDead(time));
  }
}

import { Vector } from "@/utils/Vector";

export class Particle {
  public position: Vector = new Vector(0, 0);
  public velocity: Vector = new Vector(0, 0);
  public lifespan: Lifespan = new Lifespan();
  public mass: number = 0;

  public applyForce(
    acceleration: Vector,
    restrictions: MovementRestrictions,
    onBump?: (
      bumpDirection: Vector,
      bounceDirection: Vector,
      particle: this,
    ) => void,
  ) {
    this.velocity = this.velocity
      .add(acceleration)
      .constrainMag(0, restrictions.maxVelocity);
    this.position = this.position.add(this.velocity);

    const xlBump = this.position.x < restrictions.xRange[0];
    const xrBump = this.position.x > restrictions.xRange[1];
    const ytBump = this.position.y < restrictions.yRange[0];
    const ybBump = this.position.y > restrictions.yRange[1];
    const xBump = xlBump || xrBump;
    const yBump = ytBump || ybBump;

    if (xBump) {
      this.position.x = Math.min(
        Math.max(this.position.x, restrictions.xRange[0]),
        restrictions.xRange[1],
      );
      this.velocity.x *= -restrictions.damping;
    }
    if (yBump) {
      this.position.y = Math.min(
        Math.max(this.position.y, restrictions.yRange[0]),
        restrictions.yRange[1],
      );
      this.velocity.y *= -restrictions.damping;
    }

    if (xBump || yBump) {
      const bumpDirection = new Vector(
        xlBump ? -1 : xrBump ? 1 : 0,
        ytBump ? -1 : ybBump ? 1 : 0,
      );
      onBump?.(bumpDirection, this.velocity.normalize(), this);
    }
  }
}

export class MovementRestrictions {
  public constructor(
    public xRange: [number, number],
    public yRange: [number, number],
    public damping: number,
    public maxVelocity: number,
  ) {}
}

export class Lifespan {
  public killed = false;

  public constructor(
    public duration: number = 0,
    public bornAt: number = 0,
  ) {}

  public getAge(currentTime: number) {
    return this.duration > 0
      ? Math.min(1, (currentTime - this.bornAt) / this.duration)
      : 0;
  }

  public isDead(currentTime: number) {
    return this.killed || currentTime - this.bornAt > this.duration;
  }
}

export class Emitter {}

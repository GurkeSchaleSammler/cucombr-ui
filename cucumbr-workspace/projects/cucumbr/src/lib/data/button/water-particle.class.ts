export class WaterParticle {
  private readonly vx: number;
  private vy: number;
  private readonly size: number;
  private readonly maxLife: number;
  private readonly gravity: number;
  private readonly wobble: number;

  private life: number;
  private x: number;
  private y: number;

  constructor(x: number, y: number) {
    const angle = Math.random() * Math.PI * 2;
    const tier = Math.random();

    let speed: number;
    let size: number;
    let life: number;

    if (tier < 0.45) {
      speed = 0.8 + Math.random() * 2.5;
      size = 0.8 + Math.random() * 2.2;
      life = 0.35 + Math.random() * 0.3;
    } else if (tier < 0.8) {
      speed = 2.5 + Math.random() * 5;
      size = 2 + Math.random() * 4;
      life = 0.5 + Math.random() * 0.45;
    } else {
      speed = 5 + Math.random() * 9;
      size = 4 + Math.random() * 7;
      life = 0.55 + Math.random() * 0.55;
    }

    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.size = size;
    this.maxLife = life;
    this.life = life;
    this.gravity = 0.12 + Math.random() * 0.18;
    this.wobble = (Math.random() - 0.5) * 0.08;
  }

  get dead(): boolean {
    return this.life <= 0;
  }

  update(deltaTime: number): void {
    this.vy += this.gravity;
    this.x += (this.vx + this.wobble) * deltaTime * 60;
    this.y += this.vy * deltaTime * 60;
    this.life -= deltaTime;
  }

  draw(context: CanvasRenderingContext2D): void {
    const timeRatio = this.life / this.maxLife;
    const alpha = timeRatio < 0.2 ? (timeRatio / 0.2) * 0.95 : timeRatio * 0.95;
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    const stretch = Math.min(2.2, 1 + speed * 0.07);

    context.save();
    context.translate(this.x, this.y);

    if (speed > 0.5) {
      context.rotate(Math.atan2(this.vy, this.vx));
    }

    const radiusX = this.size * stretch;
    const radiusY = this.size / stretch;
    const gradient = context.createRadialGradient(-radiusX * 0.25, -radiusY * 0.25, 0, 0, 0, radiusX);

    gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.95})`);
    gradient.addColorStop(0.4, `rgba(200, 235, 255, ${alpha * 0.6})`);
    gradient.addColorStop(0.75, `rgba(130, 200, 130, ${alpha * 0.4})`);
    gradient.addColorStop(1, `rgba(60, 140, 60, ${alpha * 0.15})`);

    context.beginPath();
    context.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
    context.fillStyle = gradient;
    context.fill();

    if (this.size > 2) {
      context.beginPath();
      context.ellipse(-radiusX * 0.3, -radiusY * 0.3, radiusX * 0.18, radiusY * 0.18, 0, 0, Math.PI * 2);
      context.fillStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
      context.fill();
    }

    context.restore();
  }
}

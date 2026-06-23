import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
  input,
  output,
} from '@angular/core';
import {CucButtonClickEvent} from '../../data/button/cuc-button-click-event.interface';
import {CucButtonMood} from '../../data/button/cuc-button-mood.type';
import {WaterParticle} from '../../data/button/water-particle.class';

@Component({
  selector: 'cuc-button',
  standalone: true,
  templateUrl: './button.html',
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Button implements AfterViewInit, OnDestroy {
  mood = input<CucButtonMood>('none');
  disabled = input(false);
  type = input<'button' | 'submit' | 'reset'>('button');

  clicked = output<CucButtonClickEvent>();

  @ViewChild('stage', { static: true })
  private readonly stageRef!: ElementRef<HTMLDivElement>;

  @ViewChild('sprayCanvas', { static: true })
  private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('buttonElement', { static: true })
  private readonly buttonRef!: ElementRef<HTMLButtonElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly particles: WaterParticle[] = [];
  private readonly burstTimeouts: ReturnType<typeof setTimeout>[] = [];
  private readonly resizeHandler = (): void => this.resizeCanvas();
  private readonly animationLoop = (timeStamp: number): void => this.loop(timeStamp);

  private context: CanvasRenderingContext2D | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private lastTime: number | null = null;
  private canvasWidth = 0;
  private canvasHeight = 0;
  private running = false;

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }

    this.context = this.canvasRef.nativeElement.getContext('2d');
    this.resizeCanvas();

    const ResizeObserverConstructor = globalThis.ResizeObserver;

    if (typeof ResizeObserverConstructor === 'function') {
      this.resizeObserver = new ResizeObserverConstructor(() => this.resizeCanvas());
      this.resizeObserver.observe(this.stageRef.nativeElement);
      return;
    }

    window.addEventListener('resize', this.resizeHandler);
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) {
      return;
    }

    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.resizeHandler);

    for (const timeout of this.burstTimeouts) {
      clearTimeout(timeout);
    }
  }

  protected onClick(event: MouseEvent): void {
    this.clicked.emit({
      originalEvent: event,
      mood: this.mood(),
    });

    if (this.mood() === 'slippery') {
      this.burst();
    }
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    const stageRect = this.stageRef.nativeElement.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;

    this.canvasWidth = stageRect.width;
    this.canvasHeight = stageRect.height;

    canvas.width = Math.max(1, Math.round(this.canvasWidth * pixelRatio));
    canvas.height = Math.max(1, Math.round(this.canvasHeight * pixelRatio));

    this.context?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  private burst(): void {
    if (!this.context || this.prefersReducedMotion()) {
      return;
    }

    const stageRect = this.stageRef.nativeElement.getBoundingClientRect();
    const buttonRect = this.buttonRef.nativeElement.getBoundingClientRect();

    const centerX = buttonRect.left - stageRect.left + buttonRect.width / 2;
    const centerY = buttonRect.top - stageRect.top + buttonRect.height / 2;
    const spreadX = Math.max(80, buttonRect.width * 0.65);
    const spreadY = Math.max(40, buttonRect.height * 0.55);
    const particleTotal = Math.round(Math.min(150, Math.max(70, buttonRect.width * 0.35)));

    for (let index = 0; index < particleTotal; index++) {
      const delay = Math.floor(index / 12) * 16;
      const timeout = setTimeout(() => {
        const jitterX = centerX + (Math.random() - 0.5) * spreadX;
        const jitterY = centerY + (Math.random() - 0.5) * spreadY;

        this.particles.push(new WaterParticle(jitterX, jitterY));
        this.startLoop();
      }, delay);

      this.burstTimeouts.push(timeout);
    }
  }

  private startLoop(): void {
    if (this.running) {
      return;
    }

    this.running = true;
    requestAnimationFrame(this.animationLoop);
  }

  private loop(timeStamp: number): void {
    if (!this.running || !this.context) {
      return;
    }

    const deltaTime = this.lastTime ? Math.min((timeStamp - this.lastTime) / 1000, 0.05) : 0.016;

    this.lastTime = timeStamp;
    this.context.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

    for (let index = this.particles.length - 1; index >= 0; index--) {
      const particle = this.particles[index];

      particle.update(deltaTime);
      particle.draw(this.context);

      if (particle.dead) {
        this.particles.splice(index, 1);
      }
    }

    if (this.particles.length > 0) {
      requestAnimationFrame(this.animationLoop);
      return;
    }

    this.running = false;
    this.lastTime = null;
    this.context.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
  }

  private prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}

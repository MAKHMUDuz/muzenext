import * as THREE from "three";

import { WORLD, clampToBounds, groundHeightAt } from "../data/world";
import type { CollisionSolver } from "./CollisionSolver";

export interface PlayerPose {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
}

export interface PlayerOptions {
  camera: THREE.PerspectiveCamera;
  solver: CollisionSolver;
  start: { x: number; z: number; yaw: number; pitch: number };
  onStep?: () => void;
}

const WALK_SPEED = 3.5;
const RUN_SPEED = 6.3;
const TURN_SPEED = 2.4;
const LOOK_LIMIT = 1.45;
const MOUSE_SENSITIVITY = 0.0026;

/**
 * First-person visitor controller with keyboard, virtual joystick, pointer
 * look and click-to-walk support. Camera position is the single source of
 * truth for interactions and the mini-map.
 */
export class PlayerController {
  readonly position = new THREE.Vector2();
  yaw: number;
  pitch: number;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly solver: CollisionSolver;
  private readonly keys = new Set<string>();
  private virtual = { x: 0, y: 0 };
  private walkTarget: { x: number; z: number } | null = null;
  private stepDistance = 0;
  private bobPhase = 0;
  private readonly onStep?: () => void;
  private lastLookAt: { x: number; z: number; targetYaw: number; targetPitch: number; speed: number } | null =
    null;
  private smoothedY = 0;
  private sensitivity = 1;
  private readonly lookEuler = new THREE.Euler(0, 0, 0, "YXZ");

  constructor(options: PlayerOptions) {
    this.camera = options.camera;
    this.solver = options.solver;
    this.onStep = options.onStep;
    this.position.set(options.start.x, options.start.z);
    this.yaw = options.start.yaw;
    this.pitch = options.start.pitch;
    this.smoothedY = groundHeightAt(options.start.x, options.start.z) + WORLD.eyeHeight;
    this.syncCamera();
  }

  setKey(code: string, down: boolean): void {
    if (down) {
      this.keys.add(code);
      this.walkTarget = null;
    } else {
      this.keys.delete(code);
    }
  }

  clearKeys(): void {
    this.keys.clear();
    this.virtual = { x: 0, y: 0 };
  }

  setVirtualMove(x: number, y: number): void {
    this.virtual = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
    if (x !== 0 || y !== 0) {
      this.walkTarget = null;
    }
  }

  setWalkTarget(x: number, z: number): void {
    const distance = Math.hypot(x - this.position.x, z - this.position.y);
    if (distance < 0.3 || distance > 14) {
      this.walkTarget = null;
      return;
    }
    this.walkTarget = { x, z };
  }

  cancelWalkTarget(): void {
    this.walkTarget = null;
  }

  /** Mouse / touch look sensitivity multiplier (0.3 – 2, default 1). */
  setSensitivity(sensitivity: number): void {
    if (!Number.isFinite(sensitivity)) return;
    this.sensitivity = Math.max(0.3, Math.min(2, sensitivity));
  }

  getSensitivity(): number {
    return this.sensitivity;
  }

  applyLookDelta(dx: number, dy: number): void {
    const factor = MOUSE_SENSITIVITY * this.sensitivity;
    this.yaw -= dx * factor;
    this.pitch = Math.max(-LOOK_LIMIT, Math.min(LOOK_LIMIT, this.pitch - dy * factor));
    this.lastLookAt = null;
  }

  /**
   * Reads yaw/pitch back from the camera quaternion. Used while
   * PointerLockControls owns mouse look, so mouse movement rotates the
   * camera directly and the controller picks the orientation up each frame.
   */
  syncFromCamera(): void {
    this.lookEuler.setFromQuaternion(this.camera.quaternion, "YXZ");
    this.yaw = this.lookEuler.y;
    this.pitch = Math.max(-LOOK_LIMIT, Math.min(LOOK_LIMIT, this.lookEuler.x));
  }

  /** Smoothly turn the camera towards a point (cinematic transitions). */
  lookTowards(x: number, z: number, targetPitch = 0.1, speed = 3.2): void {
    const targetYaw = Math.atan2(-(x - this.position.x), -(z - this.position.y));
    this.lastLookAt = { x, z, targetYaw: this.normalizeAngle(targetYaw), targetPitch, speed };
  }

  /** Animate the pitch upwards (observatory dome look-up effect). */
  lookUp(targetPitch = 0.95, speed = 1.6): void {
    this.lastLookAt = {
      x: this.position.x,
      z: this.position.y,
      targetYaw: this.yaw,
      targetPitch,
      speed,
    };
  }

  get isLookingUp(): boolean {
    return this.pitch > 0.6;
  }

  private normalizeAngle(angle: number): number {
    let a = angle;
    while (a - this.yaw > Math.PI) a -= Math.PI * 2;
    while (a - this.yaw < -Math.PI) a += Math.PI * 2;
    return a;
  }

  update(dt: number, reducedMotion: boolean): void {
    // Automatic look animation.
    if (this.lastLookAt) {
      const { targetYaw, targetPitch, speed } = this.lastLookAt;
      this.yaw += (targetYaw - this.yaw) * Math.min(1, dt * speed);
      this.pitch += (targetPitch - this.pitch) * Math.min(1, dt * speed);
      if (
        Math.abs(targetYaw - this.yaw) < 0.01 &&
        Math.abs(targetPitch - this.pitch) < 0.01
      ) {
        this.lastLookAt = null;
      }
    }

    let forward = 0;
    let strafe = 0;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) forward += 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) forward -= 1;
    if (this.keys.has("KeyA")) strafe -= 1;
    if (this.keys.has("KeyD")) strafe += 1;
    forward += -this.virtual.y;
    strafe += this.virtual.x;

    // Arrow keys left/right turn the camera, matching classic first-person
    // controls for visitors who do not use the mouse.
    if (this.keys.has("ArrowLeft")) {
      this.yaw += TURN_SPEED * dt;
      this.lastLookAt = null;
    }
    if (this.keys.has("ArrowRight")) {
      this.yaw -= TURN_SPEED * dt;
      this.lastLookAt = null;
    }

    if (this.walkTarget && forward === 0 && strafe === 0) {
      const dx = this.walkTarget.x - this.position.x;
      const dz = this.walkTarget.z - this.position.y;
      const distance = Math.hypot(dx, dz);
      if (distance < 0.25) {
        this.walkTarget = null;
      } else {
        forward = dz / distance;
        strafe = dx / distance;
      }
    }

    const length = Math.hypot(forward, strafe);
    if (length > 1) {
      forward /= length;
      strafe /= length;
    }

    const running = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
    const speed = running ? RUN_SPEED : WALK_SPEED;

    if (forward !== 0 || strafe !== 0) {
      const sin = Math.sin(this.yaw);
      const cos = Math.cos(this.yaw);
      // Forward is -Z rotated by yaw; strafe is +X rotated by yaw.
      const dx = (-sin * forward + cos * strafe) * speed * dt;
      const dz = (-cos * forward - sin * strafe) * speed * dt;
      const resolved = this.solver.resolve(this.position.x, this.position.y, dx, dz);
      const clamped = clampToBounds(resolved.x, resolved.z, 0.36);
      const moved = Math.hypot(clamped.x - this.position.x, clamped.z - this.position.y);
      this.position.set(clamped.x, clamped.z);
      this.stepDistance += moved;
      this.bobPhase += moved * 2.4;
      if (this.stepDistance > 1.9) {
        this.stepDistance = 0;
        this.onStep?.();
      }
      if (this.walkTarget) {
        const remaining = Math.hypot(
          this.walkTarget.x - this.position.x,
          this.walkTarget.z - this.position.y,
        );
        if (remaining < 0.25) {
          this.walkTarget = null;
        }
      }
    }

    const targetY = groundHeightAt(this.position.x, this.position.y) + WORLD.eyeHeight;
    this.smoothedY += (targetY - this.smoothedY) * Math.min(1, dt * 10);
    const bob = reducedMotion ? 0 : Math.sin(this.bobPhase) * 0.025;
    this.camera.position.set(this.position.x, this.smoothedY + bob, this.position.y);
    this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
  }

  getPose(): PlayerPose {
    return { x: this.position.x, z: this.position.y, yaw: this.yaw, pitch: this.pitch };
  }

  teleport(x: number, z: number, yaw?: number, pitch?: number): void {
    this.position.set(x, z);
    if (yaw !== undefined) this.yaw = yaw;
    if (pitch !== undefined) this.pitch = pitch;
    this.smoothedY = groundHeightAt(x, z) + WORLD.eyeHeight;
    this.syncCamera();
  }

  private syncCamera(): void {
    this.camera.position.set(this.position.x, this.smoothedY, this.position.y);
    this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
  }
}

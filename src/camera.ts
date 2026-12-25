/**
 * WHY: a free camera to fly by hand. Keys are read by their place on the keyboard, not their letter, so
 * the same fingers work on every layout.
 */
export type Vec3 = [number, number, number];

export interface View { eye: Vec3; right: Vec3; up: Vec3; ahead: Vec3; fov: number }

const MOVES: Readonly<Record<string, Vec3>> = {
    KeyW: [0, 0, 1], KeyS: [0, 0, -1], KeyD: [1, 0, 0], KeyA: [-1, 0, 0], Space: [0, 1, 0], KeyC: [0, -1, 0],
    ArrowUp: [0, 0, 1], ArrowDown: [0, 0, -1], ArrowRight: [1, 0, 0], ArrowLeft: [-1, 0, 0],
};
const STEEPEST = 1.553;         // just short of straight up or down
const MOUSE = 0.0021;           // radians for each pixel of mouse travel
const ramp = (value: number, start: number, end: number): number => {
    const t = Math.min(1,Math.max(0,(value-start)/(end-start)));
    return t*t*(3-2*t);
};

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Vec3): Vec3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const along = (a: Vec3, s: number, b: Vec3, t: number): Vec3 => [a[0] * s + b[0] * t, a[1] * s + b[1] * t, a[2] * s + b[2] * t];

export class Camera {
    eye: Vec3 = [0, 0, 0];
    /** Away from the ground. On a round world it follows the eye. */
    up: Vec3 = [0, 1, 0];
    /** Level direction of the gaze, always square to `up`. */
    heading: Vec3 = [0, 0, 1];
    pitch = 0;
    private roll = 0;
    private landingFromSpace = false;
    fov = Math.PI / 3;
    /** Metres a second, set with the wheel. */
    speed = 12;
    /** Multiplies the speed. A scene raises it far from the ground. */
    pace = 1;
    /** Extra metres per second for a deliberate climb, fading into the cruising speed. */
    climb = 0;
    /** Extra metres per second when pointing down into open air. */
    descent = 0;
    /** A nearby obstacle needs the full freedom to turn the velocity. */
    clearToDive = 0;
    /** A deliberate dive, before any rock bends the motion. */
    dive = 0;
    /** On foot the keys move along the ground, and something else sets the height. */
    walking = false;
    /** The world is round and its middle is the origin. */
    round = false;
    /** Radius of the body whose ground supplies the local vertical. */
    bodyRadius = 0;

    /** May bend the wanted motion before each step: keeps the eye out of the ground. */
    guide: ((camera: Camera, wish: Vec3) => Vec3) | null = null;
    /** The last word on the motion itself, for rock that is about to be hit. */
    halt: ((camera: Camera) => void) | null = null;

    /** Keys held down, by their place on the keyboard. */
    readonly held = new Set<string>();
    readonly motion: Vec3 = [0, 0, 0];
    /** What the keys ask for, eased in and out, before anything bends it. */
    private readonly drive: Vec3 = [0, 0, 0];
    /** Turning, as the change of the gaze in a second. */
    readonly swing: Vec3 = [0, 0, 0];
    private gaze: Vec3 | null = null;
    /** Takes the mouse away from the gaze, for as long as it says yes. */
    grab: ((x: number, y: number) => boolean) | null = null;

    look(from: Vec3, to: Vec3, keepMoving = false): void {
        this.aim(from, along(to, 1, from, -1), keepMoving);
    }

    /** A change of origin already has a direction. Adding that unit
     * vector to a distant eye and subtracting again loses the bearing. */
    aim(from: Vec3, direction: Vec3, keepMoving = false): void {
        this.roll = 0;
        this.eye = [...from];
        this.settle();
        this.face(unit(direction));
        // Changing the origin in free flight keeps the velocity in space.
        if (!keepMoving) {
            this.landingFromSpace = false;
            this.motion.fill(0);
            this.drive.fill(0);
            this.pace = 1;
            this.climb = this.descent = this.dive = this.clearToDive = 0;
        }
        this.swing.fill(0);
        this.gaze = null;
    }

    private face(ahead: Vec3): void {
        const rise = dot(ahead, this.up);
        const flat = along(ahead, 1, this.up, -rise);
        const length = Math.hypot(...flat);
        this.pitch = Math.atan2(rise, length);
        if (length > 1e-9) this.heading = unit(flat);
    }

    /** Weight of the space controls outside the atmosphere. */
    get space(): number {
        if (!this.bodyRadius || this.walking) return 0;
        const t = Math.min(1, Math.max(0, (Math.hypot(...this.eye) - this.bodyRadius - 16000) / 64000));
        return t * t * (3 - 2 * t);
    }

    /** Keeps `up` pointing away from the ground and the heading level. */
    private settle(): void {
        if (this.round) this.up = unit(this.eye);
        const level = along(this.heading, 1, this.up, -dot(this.heading, this.up));
        this.heading = Math.hypot(...level) > 1e-4 ? unit(level) : unit(cross(this.up, Math.abs(this.up[0]) > 0.8 ? [0, 1, 0] : [1, 0, 0]));
    }

    /** Turns to the right, radians. */
    turn(angle: number): void {
        this.heading = unit(along(this.heading, Math.cos(angle), cross(this.heading, this.up), Math.sin(angle)));
    }

    view(): View {
        const c = Math.cos(this.pitch), s = Math.sin(this.pitch);
        const right = cross(this.heading, this.up);
        const up = along(this.heading, -s, this.up, c);
        const x = Math.cos(this.roll), y = Math.sin(this.roll);
        return {
            eye: this.eye, fov: this.fov,
            ahead: along(this.heading, c, this.up, s),
            right: along(right, x, up, y),
            up: along(up, x, right, -y),
        };
    }

    /** Carry the screen axes across a pole or a change of origin. At the
     * nadir the heading alone can carry the roll into the next frame. */
    keepHorizon(right: Vec3): void {
        this.roll = 0;
        const level = this.view();
        const roll = Math.atan2(dot(right, level.up), dot(right, level.right));
        if (Math.abs(this.pitch) > Math.PI / 2 - 1e-9) this.turn(Math.sign(this.pitch) * roll);
        else this.roll = roll;
    }

    /** In the last few metres put the local radius back at the top
     * of the screen. Roll about the sight line so W keeps its course.
     * A steep dive only lifts the gaze once the pilot has stopped. */
    level(seconds: number, clearance: number, guided: boolean): void {
        const space = this.space;
        if (!guided && space > 0 && this.dive > 0.5 && this.pitch < -0.3) this.landingFromSpace = true;
        const near = ramp(16-clearance,0,12);
        const weight = this.held.has('Home') || this.walking ? 1 : guided ? 1-space : near;
        // Bound the turn even when arriving upside down.
        const upright = (angle: number): number => {
            const step = Math.min(2.4*seconds*weight,Math.abs(angle)*(1-Math.exp(-7*seconds*weight)));
            return Math.abs(angle) - step < 1e-5 ? 0 : angle - Math.sign(angle)*step;
        };
        if (weight > 0) this.roll = upright(this.roll);
        if (this.landingFromSpace && clearance < 3 && !this.held.size && Math.hypot(...this.motion) < 0.5) {
            this.pitch = upright(this.pitch);
            if (!this.pitch) this.landingFromSpace = false;
        }
    }

    private overGlobe(canvas: HTMLCanvasElement, event: PointerEvent): boolean {
        const { left, top, width, height } = canvas.getBoundingClientRect();
        const focal = height / (2 * Math.tan(this.fov / 2));
        const { right, up, ahead } = this.view();
        const ray = unit(along(along(ahead, focal, right, event.clientX - left - width / 2), 1, up, top + height / 2 - event.clientY));
        return dot(ray, this.eye) < 0 && Math.hypot(...cross(ray, this.eye)) <= this.bodyRadius;
    }

    /** Turn the eye and the screen together about the local globe. This
     * keeps the centre fixed in the picture, even with a tilted horizon. */
    private orbit(dx: number, dy: number, height: number): void {
        const { ahead, up, right } = this.view();
        const across = unit(along(right, dx, up, -dy));
        const distance = Math.hypot(...this.eye) / this.bodyRadius;
        const gain = (distance - 1) * 2 * Math.tan(this.fov / 2) / height;
        const angle = Math.hypot(dx, dy) * Math.max(0.001, Math.min(0.012, gain));
        const s = Math.sin(angle), c = Math.cos(angle) - 1;
        const rotate = (v: Vec3): Vec3 => {
            const x = dot(v, ahead), y = dot(v, across);
            return along(along(v, 1, ahead, c*x - s*y), 1, across, s*x + c*y);
        };
        this.eye = rotate(this.eye);
        this.settle();
        this.face(rotate(ahead));
        this.keepHorizon(rotate(right));
        this.drive.fill(0);
        this.motion.fill(0);
    }

    /** Moves by the held keys. Speed eases in over a fifth of a second, and out a little quicker. */
    step(seconds: number): void {
        const { right, ahead } = this.view();
        const space = this.space;
        const forward = this.walking ? this.heading : ahead;
        let want: Vec3 = [0, 0, 0];
        for (const code of this.held) {
            const m = MOVES[code];
            if (!m) continue;
            want = along(want, 1, right, m[0]);
            want = along(want, 1, forward, m[2]);
            if (!this.walking) want = along(want, 1, this.up, m[1]);
        }
        const length = Math.hypot(...want);
        const fast = this.held.has('ShiftLeft') || this.held.has('ShiftRight') ? 5 : 1;
        // Use the requested climb, never the lift applied by a rock or slope.
        const vertical = this.walking || !length ? 0 : dot(want, this.up) / length;
        const rising = Math.max(0, vertical);
        // Even a shallow descent has a fixed bearing. Only a steeper
        // one asks for extra speed, so skimming a hill stays easy.
        this.dive = this.clearToDive * ramp(-vertical,0.10,0.26);
        // On an oblique approach the height falls more slowly than the
        // distance flown. Compensate for part of that longer path.
        const closingShare = Math.max(0.52,Math.min(1,-1.25*vertical));
        const boost = this.clearToDive * ramp(-vertical,0.17,0.42) / closingShare;
        const steer = Math.max(space,this.dive);
        // Ease into a finite speed in deep space. After release the usual
        // coast would carry a fast flier well past a small moon.
        const speed = this.speed * this.pace + this.climb * rising * rising + this.descent * boost;
        const pace = length > 0 ? 1e8 * Math.tanh(speed * fast / 1e8) / length : 0;
        const brake = length || this.walking ? 0 : 1 - 1 / this.pace;
        // In space steer the speed already gained along the new sight
        // line. Easing each component separately leaves a sideways drift.
        if (steer && length) {
            for (const v of [this.drive, this.motion]) {
                const alongWish = Math.max(0, dot(v, want)) / (length * length);
                for (let k = 0; k < 3; k++) v[k]! += (want[k]! * alongWish - v[k]!) * steer;
            }
        }
        // Track the falling target speed quickly during a long descent.
        const closing = boost * this.descent / (this.descent + this.speed);
        const ease = 1 - Math.exp(-seconds * (this.walking ? 12 : length > 0 ? 5.5 + 10 * closing : 9 + 16 * brake));
        for (let k = 0; k < 3; k++) this.drive[k]! += (want[k]! * pace - this.drive[k]!) * ease;
        // What bends the motion follows from measurements, and they tremble. So the motion goes after it softly.
        const bent = this.guide?.(this, [...this.drive]) ?? this.drive;
        const follow = this.guide ? 1 - Math.exp(-seconds * (16 + 14 * brake)) : 1;
        for (let k = 0; k < 3; k++) this.motion[k]! += (bent[k]! - this.motion[k]!) * follow;
        this.halt?.(this);
        for (let k = 0; k < 3; k++) this.eye[k]! += this.motion[k]! * seconds;
        this.settle();
        // Changing the local vertical must not turn a straight line into
        // an orbit. Preserve both axes even across a pole.
        const fixed = this.walking || !this.bodyRadius ? 0 : Math.max(steer,ramp(-Math.sin(this.pitch),0.10,0.26));
        if (fixed) {
            this.face(fixed === 1 ? ahead : unit(along(this.view().ahead, 1 - fixed, ahead, fixed)));
            this.keepHorizon(right);
        }
        const gaze = this.view().ahead;
        if (this.gaze && seconds > 0) {
            for (let k = 0; k < 3; k++) this.swing[k]! += ((gaze[k]! - this.gaze[k]!) / seconds - this.swing[k]!) * Math.min(1, seconds * 20);
        }
        this.gaze = gaze;
    }

    /** Listens on the picture: click to look around with the mouse, or drag; Escape lets the mouse go. */
    attach(canvas: HTMLCanvasElement): void {
        const turn = (event: PointerEvent): void => {
            if (event.movementX || event.movementY) this.landingFromSpace = false;
            if (this.space === 1 || Math.abs(this.roll) > 1e-6 || Math.abs(this.pitch) > STEEPEST) {
                const { ahead, up, right } = this.view();
                const x = event.movementX * MOUSE, y = -event.movementY * MOUSE;
                const flat = along(ahead, Math.cos(x), right, Math.sin(x));
                this.face(along(flat, Math.cos(y), up, Math.sin(y)));
                this.keepHorizon(along(right, Math.cos(x), ahead, -Math.sin(x)));
                return;
            }
            this.turn(event.movementX * MOUSE);
            this.pitch = Math.max(-STEEPEST, Math.min(STEEPEST, this.pitch - event.movementY * MOUSE));
        };
        // The end of a drag is also a click; only a still one takes the mouse.
        let pressed: [number, number] = [0, 0];
        let orbiting = false, dragged = false;
        canvas.addEventListener('pointerdown', (event) => {
            pressed = [event.clientX, event.clientY];
            dragged = false;
            orbiting = this.space === 1 && (event.button === 2 ||
                (event.button === 0 && !document.pointerLockElement && this.overGlobe(canvas, event)));
            if (orbiting && event.isTrusted && !document.pointerLockElement) {
                canvas.setPointerCapture(event.pointerId);
            }
        });
        canvas.addEventListener('contextmenu', event => { if (this.space === 1) event.preventDefault(); });
        canvas.addEventListener('pointerup', () => { orbiting = false; });
        canvas.addEventListener('pointercancel', () => { orbiting = false; });
        canvas.addEventListener('click', (event) => {
            if (dragged || document.pointerLockElement === canvas || Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 4) return;
            // Raw mouse movement where the system offers it. Refusal is fine: dragging still works.
            void Promise.resolve(canvas.requestPointerLock({ unadjustedMovement: true }))
                .catch(() => Promise.resolve(canvas.requestPointerLock()).catch(() => undefined));
        });
        canvas.addEventListener('pointermove', (event) => {
            if (this.grab?.(event.movementX, event.movementY)) return;
            if (event.buttons && Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 4) dragged = true;
            if (orbiting && (event.buttons & 3) && this.space === 1) {
                this.orbit(event.movementX, event.movementY, canvas.clientHeight);
                return;
            }
            if (document.pointerLockElement === canvas || (event.buttons & 1) !== 0) turn(event);
        });
        canvas.addEventListener('wheel', (event) => {
            event.preventDefault();
            this.speed = Math.max(0.1, Math.min(2000, this.speed * Math.exp(-Math.sign(event.deltaY) * 0.18)));
        }, { passive: false });
        window.addEventListener('keydown', (event) => {
            if (event.ctrlKey || event.metaKey || event.altKey || event.target instanceof HTMLSelectElement) return;
            if (!(event.code in MOVES) && !event.code.startsWith('Shift') && event.code !== 'Home') return;
            // A button that was just clicked keeps the focus, and Space belongs to it. The other keys still steer.
            if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return;
            if (!event.repeat) this.landingFromSpace = false;
            this.held.add(event.code);
            event.preventDefault();
        });
        window.addEventListener('keyup', (event) => this.held.delete(event.code));
        window.addEventListener('blur', () => this.held.clear());
    }
}

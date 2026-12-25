//! uses flock
// WHY: solve the flight once per light. The screen and the lake see the same disturbed animal.
// The partners were paired once, before the game runs. The force pulls towards the moving partner even in a turn.
@group(0) @binding(0) var<uniform> F : Frame;
@group(0) @binding(1) var<storage, read> paths : array<Flight>;
@group(0) @binding(2) var<storage, read_write> swarm : array<Mote>;

fn shape(point: vec2u) -> vec4f {
    let v = vec4f(unpack2x16unorm(point.x), unpack2x16unorm(point.y));
    return vec4f(2.0 * v.xyz - 1.0, v.w);
}

// Start each turn in the flock, so both hands of the journey meet at the same place with the same speed.
fn aim(i: u32) -> vec4f {
    let dice = unpack4x8unorm(hash(i + 8051u));
    let t = F.flight_time;
    let night = dusk(F.sun, F.flight_up);
    let route = paths[i];
    let bird = shape(route.flock);
    let cycle = fract(t / 26.0) * 26.0;
    let whale = cycle < 13.0;
    let phase = select(cycle - 13.0, cycle, whale) + (dice.x - 0.5) * 0.85;
    // The shapes come with the dusk. Switched on with its first trace, the flock took one mid-way
    // through its cycle in a single frame.
    let form = smoothstep(0.7, 4.7, phase) * (1.0 - smoothstep(8.7, 12.5, phase)) * smoothstep(0.0, 0.2, night);
    let dest = shape(select(route.butterfly, route.whale, whale));
    let angle = 0.93 * t + bird.x * 4.0;
    let roll = bird.y * cos(angle) - bird.z * sin(angle);
    let curl = bird.y * sin(angle) + bird.z * cos(angle);
    let drift_ = vec3f(0.025 * sin(t * 2.2 + dice.y * 42.0), 0.025 * cos(t * 2.1 + dice.x * 51.0), 0.0);
    let lift = 0.16 * sin(3.0 * bird.x - 0.75 * t) + 0.05 * sin(bird.x * 9.0 + t);
    let loose = vec3f(bird.x * (0.91 + 0.22 * sin(t * 0.54)), roll * 0.60 + lift, curl) + drift_;
    var end = dest.xyz;
    if (whale) {
        let tail = 1.0 - smoothstep(-1.0, 0.18, dest.x);
        end.y += 0.13 * tail * sin(2.1 * t + 3.2 * dest.x) + 0.08 * dest.x;
        end.z += 0.19 * dest.x * sin(0.74 * t);
    } else {
        let flap = 0.87 * sin(3.35 * t - 0.7 * abs(dest.x));
        end.x *= cos(flap);
        end.z += abs(dest.x) * sin(flap);
        end.y -= 0.055 * sin(3.35 * t + 0.65);
    }
    let trace = mix(loose, end + 0.14 * drift_, form);
    let arc = vec3f(0.57 * sin(0.24 * t), 0.085 * sin(0.49 * t), 0.55 * cos(0.24 * t));
    let motion = mix(arc * vec3f(2.9, 1.6, 2.3), arc * vec3f(0.68, 0.6, 0.72), night);
    let right = F.flight_right;
    let up = F.flight_up;
    let p = motion + trace;
    return vec4f(23.0 * (right * p.x + up * p.y + cross(up, right) * p.z), mix(bird.w, dest.w, form));
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let i = id.x;
    let goal = aim(i);
    var m = swarm[i];
    if (F.elapsed < 0.0 || F.wake <= 0.0) {
        m = Mote(goal.xyz, goal.w, vec3f(0), 0.0, vec3f(0), 0.0);
    }
    let dt = max(0.0, F.elapsed);
    let dice = unpack4x8unorm(hash(i + 1535u));
    let up = F.flight_up;
    let t = F.flight_time;
    let home = goal.xyz + F.flight;
    let here = home + m.offset;
    let travel = -F.previous_eye;
    let travel2 = dot(travel, travel);
    let axis = select(cross(up, F.flight_right), travel * inverseSqrt(max(1e-8, travel2)), travel2 > 0.000001);
    let side = here - F.previous_eye * clamp(dot(here, F.previous_eye) / max(travel2, 1e-8), 0.0, 1.0);
    let distance_ = length(side);
    let impact = 1.0 - smoothstep(2.0, 12.0, distance_);
    let speed = sqrt(travel2) / max(dt, 0.001);
    let wake = select(0.0, smoothstep(0.3, 5.0, speed) * impact * F.wake, dt > 0.0);
    // The part of the path inside the cloud counts even when a frame crosses it in one step.
    let kick = min(1.0, (dt * 4.0 + length(travel) * 0.21) * wake);
    let out = normalize(side + (dice.xyz - 0.5) * 4.2 + vec3f(0.001));
    let swirl = cross(axis, out);
    m.velocity += kick * (out * (24.0 + 26.0 * dice.x) + 32.0 * swirl + axis * (8.0 + 16.0 * dice.y));
    m.flare = max(m.flare * exp(-1.6 * dt), min(wake, 1.0));
    // A few curious lights follow a slow visitor. Their orbit is fixed to the world, even as the head turns.
    let invite = (1.0 - smoothstep(9.0, 26.0, length(home))) * (1.0 - smoothstep(1.0, 7.0, speed));
    let curious = select(0.0, invite * dusk(F.sun, up), i % 47u == 0u);
    m.follow += (curious - m.follow) * (1.0 - exp(-dt * select(0.83, 2.8, curious > m.follow)));
    let angle = t * (0.53 + 0.39 * dice.z) + 6.283 * dice.y;
    let circle = F.flight_right * cos(angle) + cross(up, F.flight_right) * sin(angle);
    let escort = circle * (3.4 + 3.2 * dice.w) + up * (2.5 * (dice.x - 0.4) + 1.1 * sin(3.0 * angle));
    let follow = smoothstep(0.1, 0.8, m.follow);
    let towards = (escort - home) * follow;
    // Exact damped spring for a stationary target over this step, in displacement coordinates.
    let rate = mix(2.55, 5.6, follow);
    let decay = exp(-rate * dt);
    let start = m.offset - towards;
    let v = m.velocity + rate * start;
    m.offset = towards + (start + v * dt) * decay;
    m.velocity = (m.velocity - v * (rate * dt)) * decay;
    if (dot(m.offset, m.offset) + dot(m.velocity, m.velocity) < 0.000001) {
        m.offset = vec3f(0.0);
        m.velocity = vec3f(0.0);
    }
    m.place = goal.xyz + m.offset;
    m.tint = mix(goal.w, 0.92, follow);
    swarm[i] = m;
}

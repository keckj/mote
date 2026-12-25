// WHY: squeezes light into what a screen can show. The pop meter must see just what the screen shows.

// What lights itself (a coat, a bough) and not from the charts needs the daylight left at this
// height of the sun, as a share of noon, or it glows at dusk while the ground goes dark. The eye
// makes up for the rest: these are the numbers of `exposureFor` in air.ts, turned over. It stops
// short of the night, where the ground is darker than the eye makes up for.
// Pass dark in from the ground. The solar map uses shown() with its own uniform.
fn daylight(sine: f32, dark: f32) -> f32 {
    let high = max(0.0, sine);
    let twilight = clamp((sine + 0.2) / 0.42, 0.0, 1.0);
    let day = 3.0 * high * exp(-0.1 / (high + 0.04)) + 0.42 * twilight * twilight * twilight + 0.004;
    return 0.85 / clamp(pow(2.2586 / day, 0.72), 0.85, 30.0) * mix(dark, 1.0, smoothstep(-0.08, 0.04, sine));
}

fn shown(c: vec3f) -> vec3f {
    let x = c * 1.15 * F.exposure;
    return pow(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), vec3f(0.0), vec3f(1.0)), vec3f(1.0 / 2.2));
}

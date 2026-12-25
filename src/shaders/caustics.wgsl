// WHY: the same ripples cast a moving net of light over the bed and the fish.
// Sunlight travels down from the surface. The distance from the eye
// to the lit point affects visibility separately, on the return path.
fn caustic(p: vec2f, depth: f32, sun: f32) -> f32 {
    let light = F.caustics*smoothstep(0.,.42,sun)*exp(-.12*max(0.,depth)/F.clarity);
    let t = F.wind;
    let a = p+0.09*cos(p.yx*4.3-t*0.51)+0.05*sin(7.5*p+t*0.92);
    let q = a+0.17*sin(a.yx*3.7+t*0.8)+0.23*sin(2.5*a-0.93*t);
    let line = sin(q.x*7.9+0.4*t)+sin(9.1*q.y-0.39*t)+0.62*sin(6.7*(q.x+q.y));
    return light*exp(-5.4*line*line);
}

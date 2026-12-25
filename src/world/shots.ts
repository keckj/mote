/** WHY: the vents and the new crater must stay put when the observer
 * leaves the shot. Use surveyed positions on rock and local axes in space. */
import type { Camera, Vec3 } from '../camera.ts';
import { cross, dot, plus, times, unit } from './voyage.ts';
import { ringAxes, type Body } from './solar.ts';
import type { EventName, Site } from './phenomena.ts';

export const strike: Vec3 = [1712790.4505,-227974.3984,111255.8005];
const north: Vec3 = [0,1,0];
const align = (n: Vec3,axis: Vec3) => unit(plus(axis,n,-dot(axis,n)));

function frame(origin: Vec3,y: Vec3,forward: Vec3,scale: number): Site {
    const z = align(y,forward);
    return {origin,x:unit(cross(z,y)),y,z,scale};
}

function ground(eye: Vec3,forward: Vec3,scale: number): Site {
    return frame(plus(eye,unit(eye),-1.7),unit(eye),forward,scale);
}

export function shot(name: EventName, camera: Camera | null, sun: Vec3, radius: number): Site {
    const pose = (site: Site, at: Vec3, focus: Vec3, fov = 0.87): Site => {
        if (!camera) return site;
        const point = ([x,y,z]:Vec3) => plus(plus(plus(site.origin,site.x,x*site.scale),site.y,y*site.scale),site.z,z*site.scale);
        const eye = point(at), target = point(focus);
        camera.look(eye,target);
        camera.keepHorizon(unit(cross(plus(target,eye,-1),site.y)));
        camera.fov = fov;
        return site;
    };
    if (name==='volcano') {
        return pose(ground([-1322041.715,102924.266,-1248047.543],[-.683,-.180,.708],1200),[0,.51,-1.89],[0,.354,0],.84);
    }
    if (name==='duststorm') {
        return pose(ground([-396515.818,-1144473.435,3165348.499],[-.482,-.803,-.351],150),[0,.52,-1.95],[0,.32,0]);
    }
    if (name==='impact') {
        return pose(ground(strike,[.016,-.337,-.941],680),[0,2.38,-1.37],[0,.04,0]);
    }
    if (name==='geysers') {
        return pose(ground([-866314.284,189674.464,618711.728],[-.498,-.725,-.475],126000),[0,.61,-1.98],[0,.39,0]);
    }
    if (name==='aurora') {
        const pole = unit([-.07*sun[2]-.029*sun[0],1,.07*sun[0]-.029*sun[2]]);
        return pose(frame([0,0,0],pole,plus(sun,cross(pole,sun),.84),radius),[0,1.44,-1.25],[0,.72,0],.86);
    }
    if (name==='icefield') {
        const {pole,z,x} = ringAxes(sun);
        const radial = unit(plus(x,z,.65));
        const forward = unit(plus(times(radial,-1),cross(radial,pole),1.52));
        return pose(frame(times(radial,radius*1.76),pole,forward,250),[0,.13,-.86],[0,.024,0],1.09);
    }
    if (name==='loops') {
        return pose(frame([0,0,radius],[0,0,1],[0,1,0],.41*radius),[0,.32,-1.69],[0,.35,0],.83);
    }
    if (name==='medusae') {
        const p: Vec3 = [1249471.614,3749150.925,-4998892.361];
        const sight: Vec3 = [.784238,.386164,.485642];
        return pose(frame(plus(p,sight,3.8),unit(p),sight,2.4),[0,0,-1.58],[0,0,0]);
    }
    if (name==='starlings') {
        const p: Vec3 = [1249506.95,3749116.718,-4998915.429];
        const sight: Vec3 = [-.873376,.468514,.133074];
        return pose(frame(plus(plus(p,sight,480),unit(p),252),unit(p),sight,317),[0,-.72,-1.51],[0,-.115,0],1.0);
    }
    // A passing comet and an independent little world above the Moon.
    const out = unit(plus(cross(north,sun),sun,-.29));
    const across = unit(cross(out,north));
    const sky = frame(times(out,3.2*radius),unit(cross(across,out)),out,radius*.48);
    if (name==='comet') return pose(sky,[0,0,-1.61],[0,.05,0],.83);
    return pose(sky,[0,0,-2.73],[0,0,0],.91);
}

// In ordinary flight load a local effect only within sight. The small
// bodies keep the same clock, including while they are off screen.
export function nearby(world: Body,eye: Vec3,sun: Vec3,radius: number,climate: number,ice: number): EventName | undefined {
    if (world==='earth') return;
    if (world==='saturn' && ice>0) {
        const h = dot(eye,ringAxes(sun).pole);
        const r = Math.sqrt(Math.max(0,dot(eye,eye)-h*h))/radius;
        if (Math.abs(h)<1500 && r>1.25 && r<2.3 && (r<1.94 || r>2.01)) return 'icefield';
    }
    const distance = Math.hypot(...eye)/radius;
    if (world==='jupiter' && distance>1.06 && distance<9) return 'aurora';
    if (world==='sun' && distance>1.04 && distance<6) return 'loops';
    if (world==='moon' && distance>1.5 && distance<6) return 'comet';
    const name = world==='io' ? 'volcano' : world==='mars' && climate<.24 ? 'duststorm'
        : world==='enceladus' ? 'geysers' : undefined;
    if (name) {
        const site = shot(name,null,sun,radius);
        if (Math.hypot(...plus(eye,site.origin,-1))<site.scale*33) return name;
    }
    return undefined;
}

// Cross the plane twice. The eye and ice share a clock so scrubbing
// either way finds the same block. Steering hands back the eye.
export function crossRings(site: Site, camera: Camera, t: number): void {
    const phase = 2*Math.PI*t;
    const eye = plus(plus(site.origin,site.z,site.scale*(2.14-3*Math.cos(phase))),site.y,.19*site.scale*Math.cos(phase-.77));
    camera.aim(eye,plus(site.z,site.y,-.087*Math.cos(phase-.77)));
    camera.keepHorizon(site.x);
}

// Pull back before the crust opens to leave room for the highest pieces.
// Only the guided shot moves the eye. The globe stays put in free flight.
export function watchCinder(site: Site, camera: Camera, t: number): void {
    const u = Math.min(1,Math.max(0,(Math.min(t,1-t)-.128)/.19));
    const range = 2.73+1.38*u*u*(3-2*u);
    const high = Math.min(1,Math.max(0,(Math.min(t,1-t)-.32)/.127));
    const rise = .155*high*high*(3-2*high);
    camera.eye = plus(plus(site.origin,site.z,-range*site.scale),site.y,rise*site.scale);
}

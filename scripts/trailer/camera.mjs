/** WHY: seek the simulation for each frame. Recording speed must never set the speed of a flight.
 * This function runs inside the game's own tab, on both sides of the comparison. */
export function cameraRig(places) {
    const { camera } = mote;
    const screen = document.getElementById('view');
    const tick = () => new Promise(resolve => requestAnimationFrame(resolve));
    function smooth(x) {
        const t = Math.max(0, Math.min(1, x));
        return t * t * (3 - 2 * t);
    }
    const photo = canvas => canvas.toDataURL('image/jpeg', 0.965).split(',')[1];
    let still, composite;
    mote.govern(false);

    function drop(t) {
        const { from, to } = places.lake;
        // Look almost straight down at first. Lift the horizon on the last kilometre,
        // easing to exactly the position, pitch and lens of the lake bookmark.
        const u = t * t * (2 - t);
        const h = 16 * Math.expm1(Math.log1p(12e6 / 16) * (1 - u));
        const eye = from.map(x => x * (1 + h / Math.hypot(...from)));
        camera.look(eye, to.map((x, i) => eye[i] + (x - from[i])));
        camera.pitch += (-1.555 - camera.pitch) * smooth(Math.log1p(h / 14) / 5);
    }

    async function set(name, before, image) {
        still = null;
        if (before) {
            camera.walking = false;
            mote.walker.forget();
            mote.time(15.5);
            if (name === 'drop') drop(0);
            else camera.look(places[name].from, places[name].to);
        } else {
            mote.wind(0);
            if (name === 'shore') document.getElementById('terra-shore').click();
            else if (name === 'fish') mote.swim(true);
            else mote.go(name);
            if (name === 'terraform') await mote.renderer.thaw.load();
            if (places[name] || ['wolves','ladybird','fish'].includes(name)) mote.time(15.5);
            if (image) {
                still = new Image();
                still.src = 'data:image/jpeg;base64,' + image;
                await still.decode();
                if (still.width !== screen.width || still.height !== screen.height) throw Error('different frame sizes');
                composite = document.createElement('canvas');
                composite.width = screen.width;
                composite.height = screen.height;
            }
            move(name, 0, 0);
        }
        // Let terrain, camera stops and shadow charts settle outside the edit.
        for (let i = 0; i < (name === 'shore' ? 170 : 64); i++) await tick();
        if (name === 'starlings' || name === 'icefield') {
            const events = mote.renderer.events;
            for (let i = 0; i < 600 && !events.ready && !events.error; i++) await tick();
            if (!events.ready) throw Error(events.error || name + ' did not load');
        }
        if (places[name]) {
            const { from, to } = places[name];
            const d = to.map((x, i) => x - from[i]);
            const view = camera.view();
            const shift = Math.hypot(...view.eye.map((x, i) => x - from[i]));
            const turn = Math.hypot(...view.ahead.map((x, i) => x - d[i] / Math.hypot(...d)));
            if (shift > 0.001 || turn > 1e-6 || Math.abs(view.fov - Math.PI / 3) > 1e-6) {
                throw Error(name + ' no longer matches the original camera');
            }
        }
        if (before) return photo(screen);
    }

    function move(name, t, seconds) {
        if (name === 'drop') { drop(t); return; }
        mote.wind(seconds);
        switch (name) {
            case 'wolves': mote.wind(0.1 + t * 4.65); break;
            case 'ladybird': mote.wind(t * 3); break;
            case 'fish': mote.wind(3.9 + t * 4.4); break;
            case 'starlings': mote.moment(0.11 + 0.36 * t); break;
            case 'icefield': mote.moment(0.306 + 0.134 * t); break;
            case 'terraform':
                mote.terraform(0.33 * t);
                mote.wind(7.92 * t);
                break;
            case 'shore':
                mote.terraform(0.33 + 0.67 * smooth(seconds / 8.5));
                mote.wind(7.92 + seconds * 1.65);
                break;
        }
    }

    async function frame(name, t, seconds) {
        move(name, t, seconds);
        // Seek before the draw. Read the canvas in the very same animation frame,
        // before WebGPU gives the texture back to the compositor.
        if (name === 'drop') await tick();
        await tick();
        if (mote.errors.length) throw Error(mote.errors[0]);
        if (!still) return photo(screen);
        const fraction = name === 'lake' ? (seconds - 0.7) / 2.45 : (seconds - 0.35) / 1.25;
        if (fraction >= 1) return photo(screen);
        const ctx = composite.getContext('2d');
        const x = Math.round(smooth(fraction) * screen.width);
        // A 2D context can get a transparent image directly from the WebGPU
        // canvas on Linux. Take the same readback as the unobscured frames.
        const live = new Image();
        live.src = screen.toDataURL('image/png');
        await live.decode();
        ctx.drawImage(live, 0, 0);
        ctx.drawImage(still, x, 0, screen.width - x, screen.height, x, 0, screen.width - x, screen.height);
        if (x > 0 && x < screen.width) {
            ctx.fillStyle = '#fff9e6';
            ctx.fillRect(x - 1, 0, 2, screen.height);
        }
        return photo(composite);
    }
    return { set, frame };
}

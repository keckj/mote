// WHY: one fixed port, so every note, test and script can name the same address.
import { defineConfig } from 'vite';

export default defineConfig({
    server: { port: 5200, strictPort: true },
    build: {
        target: 'esnext',
        // Keep the shader sources cached when only the controls or flight paths change.
        rolldownOptions: { output: { codeSplitting: { groups: [
            { name: 'phenomena', test: /\/(event(-\w+)?|aerosol)\.wgsl/, priority: 1 },
            { name: 'wildlife', test: /\/(animal|bear|butterfly|coat|comb|deer|duck|fox|goose|insect|carapace|legs|herb|enamel|lantern|fish|pollen|hare|herd|kite|mammal|migration|paddle|pelt|tracks|wolf)\.wgsl/, priority: 1 },
            { name: 'shaders', test: /\.wgsl/ },
        ] } } },
    },
});

/** WHY: one set of surveyed levels for the beds, the water and the roots, even when
 * a visitor hides the water. In cliff coordinates each station gives x, height, z and
 * half width in metres. Only consecutive stations in the same run share a current. */
import { Records, structLayout } from '../gpu/layout.ts';
import { shaderText } from '../gpu/programs.ts';
import { LAKES, TARN } from './valley.ts';

type Station = [number, number, number, number];
const surveys: Station[][] = [
    [ // West ridge
        [-26, 89.0, 22, 2.4],
        [-28, 84.5, 15, 3.0],
        [-25, 82.2, 7, 2.6],
        [-21, 81.9, 1, 2.4],
        [-23, 78.1, -8, 3.2],
        [-22, 73.9, -17, 3.5],
        [-17, 72.2, -24, 2.9],
        [-16, 67.2, -32, 3.1],
        [-11, 65.4, -37, 3.9],
        [-12, 57.9, -44, 3.8],
        [-6, 51.7, -49, 3.3],
        [-5, 43.9, -54, 3.9],
        [2, 33.7, -57, 4.5],
        [7, 27.6, -60, 4.2],
    ],
    [ // High ridge
        [-8, 95.0, 31, 3.1],
        [-12, 94.3, 39, 3.8],
        [-8, 90.8, 49, 3.5],
        [-14, 89.5, 57, 3.4],
        [-6, 87.5, 64, 4.3],
        [3, 86.1, 63, 4.7],
        [14, 79.9, 65, 4.3],
        [20, 75.7, 71, 4.6],
        [27, 71.0, 72, 5.5],
        [34, 58.6, 80, 5.5],
        [40, 40.6, 82, 5.2],
    ],
    [ // Snow gully
        [-88, 71.1, 85, 2.3],
        [-91, 68.9, 93, 2.9],
        [-87, 66.4, 104, 2.4],
        [-75, 66.2, 112, 2.2],
        [-70, 62.0, 126, 3.0],
        [-63, 59.6, 132, 3.3],
        [-54, 58.2, 133, 2.7],
        [-47, 55.9, 138, 2.9],
        [-37, 54.3, 137, 3.7],
        [-29, 50.8, 140, 3.6],
        [-16, 46.8, 142, 3.1],
        [-10, 45.0, 140, 3.6],
        [-1, 40.8, 138, 4.2],
        [6, 31.6, 143, 3.8],
        [15, 19.1, 145, 3.6],
    ],
    [ // Upper shelf
        [-60, -87.4, -192, 2.8],
        [-49, -87.6, -188, 3.5],
        [-42, -90.6, -192, 3.3],
        [-32, -96.3, -194, 3.2],
        [-26, -98.8, -200, 4.2],
        [-21, -102.3, -205, 4.6],
        [-14, -108.7, -206, 4.2],
        [-9, -114.4, -203, 4.5],
        [-3, -120.9, -201, 5.5],
    ],
    [ // Meltwater
        [-14, 94.1, 30, 2.9],
        [-5, 93.7, 21, 3.8],
        [2, 92.3, 19, 3.7],
        [10, 90.3, 22, 3.9],
        [17, 84.2, 19, 5.0],
        [21, 79.3, 12, 5.6],
        [30, 71.2, 10, 5.4],
        [34, 62.7, 5, 5.9],
        [40, 47.8, 3, 7.0],
    ],
    [ // South fork
        [40, -218.4, -61, 4.5],
        [49, -229.1, -64, 5.3],
        [55, -237.4, -70, 5.0],
        [60, -247.3, -82, 5.0],
        [66, -254.0, -87, 6.0],
        [75, -261.6, -94, 6.5],
        [86, -268.2, -100, 6.1],
        [95, -269.3, -98, 6.4],
        [104, -274.5, -99, 7.4],
        [115, -280.0, -94, 7.5],
        [126, -284.2, -93, 7.2],
        [139, -290.5, -99, 7.9],
    ],
    [ // Falling water
        [67, -198.6, 0, 6.0],
        [75, -209.8, -3, 6.9],
        [80, -220.9, -12, 6.8],
        [82, -227.4, -21, 6.9],
        [91, -237.9, -26, 8.0],
        [98, -249.7, -34, 8.5],
        [99, -259.3, -44, 8.3],
        [106, -269.1, -55, 8.8],
        [113, -270.2, -60, 9.9],
        [127, -276.1, -66, 10.1],
        [131, -282.3, -77, 9.9],
        [140, -290.0, -88, 10.7],
    ],
    [ // Northern fork
        [73, -166.4, 81, 5.6],
        [86, -171.8, 79, 6.2],
        [94, -175.7, 76, 5.9],
        [97, -184.2, 66, 5.8],
        [105, -196.8, 57, 6.6],
        [113, -200.3, 51, 6.9],
        [116, -208.5, 37, 6.4],
        [110, -213.0, 26, 6.7],
        [115, -217.8, 16, 7.5],
        [111, -224.0, 6, 7.5],
        [117, -233.1, -6, 7.1],
        [115, -240.2, -15, 7.7],
        [120, -249.8, -26, 8.4],
        [113, -259.7, -37, 8.1],
        [110, -268.5, -47, 7.9],
        [106, -269.1, -55, 8.7],
    ],
    [ // East fork
        [49, -140.8, 144, 4.3],
        [62, -146.5, 142, 5.0],
        [71, -151.9, 134, 4.7],
        [84, -156.5, 130, 4.6],
        [90, -160.4, 122, 5.5],
        [102, -163.6, 119, 5.9],
        [117, -168.9, 114, 5.5],
        [124, -171.8, 105, 5.7],
        [128, -174.9, 92, 6.7],
        [122, -177.0, 84, 6.7],
        [112, -178.0, 80, 6.3],
        [108, -181.2, 73, 6.9],
        [111, -192.8, 63, 7.7],
        [105, -196.8, 57, 7.5],
    ],
    [ // Upper meander
        [31, -259.4, -201, 4.7],
        [40, -261.9, -199, 5.4],
        [47, -262.1, -188, 5.1],
        [58, -262.2, -178, 5.0],
        [61, -262.3, -168, 5.9],
        [69, -262.5, -155, 6.3],
        [80, -262.8, -153, 6.3],
        [94, -265.9, -157, 5.9],
        [110, -272.9, -159, 6.2],
        [121, -276.3, -161, 7.1],
        [130, -280.8, -154, 7.2],
        [140, -281.5, -145, 6.8],
        [153, -286.4, -134, 7.4],
    ],
    [ // Scree
        [87, -63.6, 360, 3.0],
        [80, -68.5, 346, 3.6],
        [74, -75.0, 330, 3.2],
        [73, -80.2, 315, 3.0],
        [82, -86.2, 299, 3.9],
        [83, -98.2, 279, 4.2],
        [90, -105.8, 266, 3.6],
        [94, -114.8, 252, 3.8],
        [100, -120.8, 237, 4.7],
        [107, -126.4, 224, 4.6],
        [108, -130.6, 212, 4.1],
        [125, -139.3, 202, 4.7],
        [129, -144.0, 191, 5.4],
        [141, -149.6, 185, 5.0],
        [144, -154.8, 170, 4.8],
        [137, -158.6, 159, 5.5],
        [133, -162.7, 145, 5.9],
        [125, -165.5, 134, 5.4],
        [118, -166.7, 126, 5.5],
        [117, -168.9, 114, 6.4],
    ],
];

// Soften the turns between readings. Interpolate the height linearly so no
// reach can climb back uphill, even at a junction in a nearly flat basin.
const streams = surveys.map((stations) => {
    const path: Station[] = [stations[0]!];
    for (let k = 1; k < stations.length; k++) {
        const a = stations[k - 1]!, b = stations[k]!;
        const p = stations[k - 2] ?? a, q = stations[k + 1] ?? b;
        for (const t of [0.33, 0.67, 1]) {
            const point = a.map((v, j) => {
                const end = b[j]!;
                if (j === 1 || j === 3) return v + t * (end - v);
                const incoming = 0.5 * (end - p[j]!);
                const outgoing = 0.5 * (q[j]! - v);
                return v + (end - v) * t*t*(3 - 2*t) + t*(1 - t)*((1 - t)*incoming - t*outgoing);
            }) as Station;
            path.push(point);
        }
    }
    return path;
});
// The mountain pool and reaches follow the meadow lakes. The two sets have their own
// origins. Convert to eye space only when drawing the water.
export const reaches = LAKES.length + 1 + streams.reduce((sum, course) => sum + course.length - 1, 0);

export function watershed(): Records {
    const records = new Records(structLayout(shaderText('creek'), 'Reach'), reaches);
    let next = 0;
    const add = (a: Station, b: Station): void => {
        records.set('head', a, next);
        records.set('tail', b, next++);
    };
    for (const pool of LAKES) add(pool, pool);
    add(TARN, TARN);
    for (const course of streams) {
        // Share both corners of every cross section. Even a steep bend then meets
        // the next stretch without an overlapping wedge of water above the bank.
        const edges = course.map((point, i) => {
            const a = course[Math.max(0, i - 1)]!, b = course[Math.min(course.length - 1, i + 1)]!;
            const x = b[0] - a[0], z = b[2] - a[2];
            const width = point[3] / Math.hypot(x, z);
            return [-z * width, x * width];
        });
        let distance = 0;
        for (let k = 1; k < course.length; k++) {
            const a = course[k - 1]!, b = course[k]!;
            const end = distance + Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1]);
            // Up to eight consecutive reaches share one box. The
            // field can skip it with one test, even where two rivers meet.
            if ((k - 1) % 8 === 0) {
                const span = course.slice(k - 1, k + 8);
                const x = span.map(p => p[0]), z = span.map(p => p[2]);
                const r = 1.7 * Math.max(...span.map(p => p[3]));
                records.set('skip', span.length - 1, next);
                records.set('bound', [Math.min(...x) - r, Math.min(...z) - r, Math.max(...x) + r, Math.max(...z) + r], next);
            }
            records.set('arc', [distance, end], next);
            distance = end;
            records.set('banks', [...edges[k - 1]!, ...edges[k]!], next);
            add(course[k - 1]!, course[k]!);
        }
    }
    return records;
}

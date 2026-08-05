/**
 * Procedural terrain dimensions and course layout.
 *
 * The center lane remains predictable for movement testing.
 * Natural height variation is applied more strongly toward the sides.
 */

export const TERRAIN_CONFIG = Object.freeze({

    width: 72,

    depth: 104,

    segmentsX: 108,

    segmentsZ: 208,

    surfaceSampleDistance: 0.25,

    raycastHeight: 120,

    pathHalfWidth: 7,

    spawnPosition: Object.freeze({
        x: 0,
        y: 30,
        z: 40
    }),

    course: Object.freeze({
        spawnEndZ: 28,
        rampEndZ: 10,
        plateauEndZ: 3,
        dropEndZ: 1.5,
        landingEndZ: -10,
        hillsEndZ: -27,
        roughEndZ: -42,
        highPoint: 14
    }),

    edges: Object.freeze({
        startX: 28,
        width: 8,
        height: 4
    })

});

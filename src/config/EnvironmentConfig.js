/**
 * Environment asset catalog and placement zones.
 *
 * To customize the map:
 * - Add or remove file names in a group.
 * - Change areas to move a group around the map.
 * - Change targetHeight to resize a category in world units.
 * - Change collisionRadius to adjust physical blocking.
 */

const NATURE_ROOT = "src/assets/models/environment/nature";

const MODEL_EXTENSION = "gltf";

const asset = (name) => (
    `${NATURE_ROOT}/${name}.${MODEL_EXTENSION}`
);

const numbered = (prefix, count) => (
    Array.from(
        { length: count },
        (_, index) => asset(`${prefix}_${index + 1}`)
    )
);

const area = (xMin, xMax, zMin, zMax) => Object.freeze({
    xMin,
    xMax,
    zMin,
    zMax
});

const sideAreas = (zMin, zMax, innerX = 10, outerX = 31) => ([
    area(-outerX, -innerX, zMin, zMax),
    area(innerX, outerX, zMin, zMax)
]);

const heightRange = (min, max) => Object.freeze({ min, max });

const group = ({
    id,
    files,
    areas,
    targetHeight,
    placementRadius,
    collisionRadius = 0,
    maxTerrainSlope = 35,
    yOffset = 0,
    castShadow = true,
    doubleSided = true
}) => Object.freeze({
    id,
    files: Object.freeze(files),
    areas: Object.freeze(areas),
    targetHeight: heightRange(targetHeight[0], targetHeight[1]),
    placementRadius,
    collisionRadius,
    maxTerrainSlope,
    yOffset,
    castShadow,
    doubleSided
});

export const ENVIRONMENT_CONFIG = Object.freeze({

    seed: 24681357,

    maxConcurrentLoads: 2,

    placementAttempts: 80,

    raycastHeight: 120,

    groups: Object.freeze([

        group({
            id: "birch-trees",
            files: numbered("BirchTree", 5),
            areas: [area(-31, -10, 25, 48)],
            targetHeight: [6, 8],
            placementRadius: 3,
            collisionRadius: 0.55,
            maxTerrainSlope: 28
        }),

        group({
            id: "maple-trees",
            files: numbered("MapleTree", 5),
            areas: [area(10, 31, 25, 48)],
            targetHeight: [6, 8],
            placementRadius: 3,
            collisionRadius: 0.6,
            maxTerrainSlope: 28
        }),

        group({
            id: "dead-trees",
            files: numbered("DeadTree", 10),
            areas: sideAreas(-40, -12, 9, 31),
            targetHeight: [5, 8],
            placementRadius: 2.5,
            collisionRadius: 0.5,
            maxTerrainSlope: 34
        }),

        group({
            id: "bushes",
            files: [
                asset("Bush"),
                asset("Bush_Flowers"),
                asset("Bush_Large"),
                asset("Bush_Large_Flowers"),
                asset("Bush_Small"),
                asset("Bush_Small_Flowers")
            ],
            areas: [
                ...sideAreas(18, 46, 9, 31),
                ...sideAreas(-9, 1, 9, 29)
            ],
            targetHeight: [1.1, 2],
            placementRadius: 1.25,
            collisionRadius: 0.75,
            maxTerrainSlope: 36
        }),

        group({
            id: "flowers",
            files: [
                asset("Flower_1"),
                asset("Flower_1_Clump"),
                asset("Flower_2"),
                asset("Flower_2_Clump"),
                asset("Flower_3_Clump"),
                asset("Flower_4_Clump"),
                asset("Flower_5_Clump")
            ],
            areas: [
                ...sideAreas(29, 48, 8, 30),
                ...sideAreas(-9, 1, 8, 27)
            ],
            targetHeight: [0.45, 0.85],
            placementRadius: 0.55,
            maxTerrainSlope: 38,
            yOffset: 0.01,
            castShadow: false
        }),

        group({
            id: "grass",
            files: [
                asset("Grass_Large"),
                asset("Grass_Large_Extruded"),
                asset("Grass_Small")
            ],
            areas: [
                ...sideAreas(22, 48, 8, 30),
                ...sideAreas(-25, 1, 8, 30)
            ],
            targetHeight: [0.5, 1],
            placementRadius: 0.7,
            maxTerrainSlope: 40,
            yOffset: 0.01,
            castShadow: false
        })

    ])

});

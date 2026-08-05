import * as THREE from "three";

import { TERRAIN_CONFIG } from "../config/TerrainConfig.js";

export function createTerrain(config = TERRAIN_CONFIG) {

    const geometry = new THREE.PlaneGeometry(
        config.width,
        config.depth,
        config.segmentsX,
        config.segmentsZ
    );

    const positions = geometry.attributes.position;
    const colors = [];
    const color = new THREE.Color();

    for (let i = 0; i < positions.count; i++) {

        const x = positions.getX(i);
        const z = -positions.getY(i);
        const height = getTerrainHeight(x, z, config);

        positions.setZ(i, height);

        getTerrainColor(color, x, z, height, config);

        const variation =
            Math.sin(x * 0.43 + z * 0.31) * 0.025;

        color.offsetHSL(0, 0, variation);
        colors.push(color.r, color.g, color.b);

    }

    geometry.setAttribute(
        "color",
        new THREE.Float32BufferAttribute(colors, 3)
    );

    geometry.rotateX(-Math.PI / 2);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    const material = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 1,
        metalness: 0,
        side: THREE.DoubleSide
    });

    const terrain = new THREE.Mesh(geometry, material);

    terrain.name = "procedural-terrain";
    terrain.receiveShadow = true;
    terrain.userData.terrainConfig = config;
    terrain.userData.sampleSurface = (x, z, target = {}) => (
        sampleTerrainSurface(x, z, config, target)
    );

    return terrain;

}

export function getTerrainHeight(x, z, config = TERRAIN_CONFIG) {

    const course = config.course;
    let height = 0;

    if (z >= course.spawnEndZ) {

        height = 0;

    } else if (z >= course.rampEndZ) {

        const progress = smoothStep(
            (course.spawnEndZ - z) /
            (course.spawnEndZ - course.rampEndZ)
        );

        height = progress * course.highPoint;

    } else if (z >= course.plateauEndZ) {

        height = course.highPoint;

    } else if (z >= course.dropEndZ) {

        const progress = smoothStep(
            (course.plateauEndZ - z) /
            (course.plateauEndZ - course.dropEndZ)
        );

        height = course.highPoint * (1 - progress);

    } else if (z >= course.landingEndZ) {

        height = 0;

    } else if (z >= course.hillsEndZ) {

        const progress =
            (course.landingEndZ - z) /
            (course.landingEndZ - course.hillsEndZ);

        const envelope = Math.sin(progress * Math.PI);

        height = envelope * (
            Math.sin(z * 0.72) * 1.7 +
            Math.cos(x * 0.42) * 0.8
        );

    } else if (z >= course.roughEndZ) {

        const progress =
            (course.hillsEndZ - z) /
            (course.hillsEndZ - course.roughEndZ);

        const envelope = Math.sin(progress * Math.PI);
        const bumps =
            Math.abs(Math.sin(x * 0.82) * Math.cos(z * 0.91)) * 2.2;

        height = envelope * bumps;

    } else {

        const step = Math.floor((course.roughEndZ - z) / 2);

        height = Math.min(step, 5) * 0.5;

    }

    const sideProgress = smoothStep(
        (Math.abs(x) - config.pathHalfWidth) /
        (config.edges.startX - config.pathHalfWidth)
    );

    const naturalRelief = (
        Math.sin(x * 0.24) * 0.65 +
        Math.cos(z * 0.19) * 0.5 +
        Math.sin((x + z) * 0.13) * 0.4
    );

    height += naturalRelief * sideProgress;

    const edgeProgress = smoothStep(
        (Math.abs(x) - config.edges.startX) /
        config.edges.width
    );

    height += edgeProgress * config.edges.height;

    return height;

}

export function sampleTerrainSurface(
    x,
    z,
    config = TERRAIN_CONFIG,
    target = {}
) {

    if (
        Math.abs(x) > config.width * 0.5 ||
        Math.abs(z) > config.depth * 0.5
    ) {

        return null;

    }

    const distance = config.surfaceSampleDistance ?? 0.25;
    const height = getTerrainHeight(x, z, config);
    const heightX = (
        getTerrainHeight(x + distance, z, config) -
        getTerrainHeight(x - distance, z, config)
    ) / (distance * 2);
    const heightZ = (
        getTerrainHeight(x, z + distance, config) -
        getTerrainHeight(x, z - distance, config)
    ) / (distance * 2);

    target.height = height;
    target.slopeAngle = THREE.MathUtils.radToDeg(
        Math.atan(Math.hypot(heightX, heightZ))
    );

    return target;

}

function getTerrainColor(color, x, z, height, config) {

    const course = config.course;
    const onDrop =
        z < course.plateauEndZ &&
        z >= course.dropEndZ;

    if (onDrop) {

        color.setHex(0x88715a);

    } else if (height >= course.highPoint * 0.72) {

        color.setHex(0x718a58);

    } else if (z < course.hillsEndZ) {

        color.setHex(0x7f8965);

    } else if (Math.abs(x) > config.pathHalfWidth + 8) {

        color.setHex(0x668b61);

    } else {

        color.setHex(0x75996a);

    }

    color.offsetHSL(
        0,
        0,
        Math.max(-0.04, Math.min(0.04, height * 0.003))
    );

}

function smoothStep(value) {

    const clamped = Math.max(0, Math.min(1, value));

    return clamped * clamped * (3 - 2 * clamped);

}

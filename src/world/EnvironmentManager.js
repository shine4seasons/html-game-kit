import * as THREE from "three";

/**
 * Loads static environment assets and grounds them on the terrain.
 *
 * X/Z placement comes from EnvironmentConfig. Y is always calculated
 * from the current terrain surface.
 */
export class EnvironmentManager {

    constructor({ scene, terrain, assetLoader, collisionManager }) {

        this.scene = scene;
        this.terrain = terrain;
        this.assetLoader = assetLoader;
        this.collisionManager = collisionManager;

        this.root = new THREE.Group();
        this.root.name = "environment";

        this.scene.add(this.root);

        this.instances = [];
        this.reservedPlacements = [];

        this.raycaster = new THREE.Raycaster();
        this.rayOrigin = new THREE.Vector3();
        this.rayDirection = new THREE.Vector3(0, -1, 0);
        this.surfaceNormal = new THREE.Vector3(0, 1, 0);
        this.upDirection = new THREE.Vector3(0, 1, 0);
        this.normalMatrix = new THREE.Matrix3();

        this.config = null;
        this.destroyed = false;

    }

    async load(config) {

        this.config = config;

        const entries = this.#createEntries(config);
        const batchSize = config.maxConcurrentLoads;

        for (let index = 0; index < entries.length; index += batchSize) {

            if (this.destroyed) {

                return;

            }

            const batch = entries.slice(index, index + batchSize);

            await Promise.allSettled(
                batch.map(entry => this.#loadEntry(entry))
            );

            if (index + batchSize < entries.length) {

                await waitForNextFrame();

            }

        }

    }

    refreshTerrainPlacement() {

        for (const instance of this.instances) {

            const surface = this.#sampleTerrain(
                instance.model.position.x,
                instance.model.position.z
            );

            if (!surface) {

                continue;

            }

            instance.model.position.y =
                surface.point.y +
                instance.groundOffset +
                instance.yOffset;

        }

    }

    destroy() {

        this.destroyed = true;

        for (const instance of this.instances) {

            if (instance.collider) {

                this.collisionManager?.removeStaticCollider(
                    instance.collider
                );

            }

        }

        this.root.removeFromParent();
        this.instances.length = 0;
        this.reservedPlacements.length = 0;

    }

    #createEntries(config) {

        const entries = [];

        for (const group of config.groups) {

            group.files.forEach((path, index) => {

                const random = createRandom(
                    hashString(`${config.seed}:${group.id}:${index}`)
                );

                const placement = this.#findPlacement(
                    group,
                    index,
                    random,
                    config
                );

                if (!placement) {

                    return;

                }

                entries.push({
                    group,
                    path,
                    placement,
                    rotationY: random() * Math.PI * 2,
                    targetHeight: THREE.MathUtils.lerp(
                        group.targetHeight.min,
                        group.targetHeight.max,
                        random()
                    )
                });

            });

        }

        return entries;

    }

    #findPlacement(group, assetIndex, random, config) {


        for (let attempt = 0; attempt < config.placementAttempts; attempt++) {

            const areaIndex =
                (assetIndex + attempt) % group.areas.length;
            const placementArea = group.areas[areaIndex];

            const x = THREE.MathUtils.lerp(
                placementArea.xMin,
                placementArea.xMax,
                random()
            );

            const z = THREE.MathUtils.lerp(
                placementArea.zMin,
                placementArea.zMax,
                random()
            );

            const surface = this.#sampleTerrain(
                x,
                z,
                config.raycastHeight
            );

            if (!surface || surface.slopeAngle > group.maxTerrainSlope) {

                continue;

            }


            if (!this.#hasPlacementSpace(
                x,
                z,
                group.placementRadius
            )) {

                continue;

            }

            return this.#reservePlacement(
                x,
                z,
                group.placementRadius
            );

        }


        return null;

    }

    #hasPlacementSpace(x, z, radius) {

        return this.reservedPlacements.every((placement) => {

            const dx = x - placement.x;
            const dz = z - placement.z;
            const minimumDistance = radius + placement.radius;

            return (
                dx * dx + dz * dz >=
                minimumDistance * minimumDistance
            );

        });

    }

    #reservePlacement(x, z, radius) {

        const placement = { x, z, radius };

        this.reservedPlacements.push(placement);

        return placement;

    }

    async #loadEntry(entry) {

        try {

            const asset = await this.assetLoader.loadModel(entry.path);

            if (this.destroyed) {

                return;

            }

            const source = asset.scene ?? asset;
            const model = source.clone(true);

            model.name = `environment:${entry.group.id}`;
            model.position.set(
                entry.placement.x,
                0,
                entry.placement.z
            );
            model.rotation.y = entry.rotationY;

            this.#configureMeshes(model, entry.group);

            const groundOffset = this.#scaleToHeight(
                model,
                entry.targetHeight
            );

            const surface = this.#sampleTerrain(
                model.position.x,
                model.position.z
            );

            if (!surface) {

                return;

            }

            model.position.y =
                surface.point.y +
                groundOffset +
                entry.group.yOffset;

            const collider = entry.group.collisionRadius > 0
                ? this.collisionManager?.addStaticCylinder({
                    object: model,
                    radius: entry.group.collisionRadius,
                    groundOffset,
                    height: entry.targetHeight
                }) ?? null
                : null;

            model.userData.environment = {
                assetPath: entry.path,
                groupId: entry.group.id,
                groundOffset,
                collisionRadius: entry.group.collisionRadius
            };

            this.root.add(model);

            this.instances.push({
                model,
                collider,
                groundOffset,
                yOffset: entry.group.yOffset
            });

        } catch (error) {

            console.warn(
                `Failed to load environment asset: ${entry.path}`,
                error
            );

        }

    }

    #configureMeshes(model, group) {

        model.traverse((child) => {

            if (!child.isMesh) {

                return;

            }

            child.castShadow = group.castShadow;
            child.receiveShadow = true;

            const materials = Array.isArray(child.material)
                ? child.material
                : [child.material];

            const configured = materials.map((material) => {

                const clone = material.clone();

                if (group.doubleSided) {

                    clone.side = THREE.DoubleSide;

                }

                return clone;

            });

            child.material = Array.isArray(child.material)
                ? configured
                : configured[0];

        });

    }

    #scaleToHeight(model, targetHeight) {

        model.updateWorldMatrix(true, true);

        const bounds = new THREE.Box3().setFromObject(model);
        const sourceHeight = bounds.max.y - bounds.min.y;

        if (sourceHeight > 0) {

            model.scale.multiplyScalar(targetHeight / sourceHeight);
            model.updateWorldMatrix(true, true);
            bounds.setFromObject(model);

        }

        return model.position.y - bounds.min.y;

    }

    #sampleTerrain(x, z, raycastHeight = null) {

        const originY =
            raycastHeight ??
            this.config?.raycastHeight ??
            120;

        this.rayOrigin.set(x, originY, z);
        this.raycaster.set(this.rayOrigin, this.rayDirection);

        const hit = this.raycaster.intersectObject(
            this.terrain,
            true
        )[0];

        if (!hit) {

            return null;

        }

        return {
            point: hit.point,
            slopeAngle: this.#getSlopeAngle(hit)
        };

    }

    #getSlopeAngle(hit) {

        if (!hit.face) {

            return 0;

        }

        this.normalMatrix.getNormalMatrix(hit.object.matrixWorld);

        this.surfaceNormal
            .copy(hit.face.normal)
            .applyNormalMatrix(this.normalMatrix)
            .normalize();

        const upDot = THREE.MathUtils.clamp(
            this.surfaceNormal.dot(this.upDirection),
            -1,
            1
        );

        return THREE.MathUtils.radToDeg(Math.acos(upDot));

    }

}

function waitForNextFrame() {

    if (typeof requestAnimationFrame !== "function") {

        return Promise.resolve();

    }

    return new Promise(resolve => {

        requestAnimationFrame(resolve);

    });

}

function hashString(value) {

    let hash = 2166136261;

    for (let index = 0; index < value.length; index++) {

        hash ^= value.charCodeAt(index);
        hash = Math.imul(hash, 16777619);

    }

    return hash >>> 0;

}

function createRandom(seed) {

    let state = seed >>> 0;

    return () => {

        state += 0x6D2B79F5;

        let value = state;

        value = Math.imul(value ^ value >>> 15, value | 1);
        value ^= value + Math.imul(value ^ value >>> 7, value | 61);

        return ((value ^ value >>> 14) >>> 0) / 4294967296;

    };

}

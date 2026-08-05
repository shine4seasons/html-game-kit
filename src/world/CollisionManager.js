import { PLAYER_CONFIG } from "../config/GameConfig.js";

/**
 * Resolves player movement against static cylindrical obstacles.
 */
export class CollisionManager {

    constructor() {

        this.staticColliders = [];

    }

    addStaticCylinder({ object, radius, groundOffset, height }) {

        if (!object || radius <= 0 || height <= 0) {

            return null;

        }

        const collider = {
            object,
            radius,
            groundOffset,
            height
        };

        this.staticColliders.push(collider);

        return collider;

    }

    removeStaticCollider(collider) {

        const index = this.staticColliders.indexOf(collider);

        if (index >= 0) {

            this.staticColliders.splice(index, 1);

        }

    }

    clear() {

        this.staticColliders.length = 0;

    }

    resolvePlayers(players) {

        let collided = false;

        for (let first = 0; first < players.length; first++) {

            for (let second = first + 1; second < players.length; second++) {

                collided = this.#resolvePlayerPair(
                    players[first],
                    players[second]
                ) || collided;

            }

        }

        return collided;

    }

    resolvePlayer({ position, previousX, previousZ, groundOffset }) {

        const playerFeetY = position.y - groundOffset;
        const playerHeadY = playerFeetY + PLAYER_CONFIG.collisionHeight;
        const epsilonSquared =
            PLAYER_CONFIG.collisionEpsilon *
            PLAYER_CONFIG.collisionEpsilon;

        let collided = false;

        for (
            let iteration = 0;
            iteration < PLAYER_CONFIG.collisionResolveIterations;
            iteration++
        ) {

            let resolvedCollision = false;

            for (const collider of this.staticColliders) {

                const colliderBaseY =
                    collider.object.position.y -
                    collider.groundOffset;
                const colliderTopY =
                    colliderBaseY +
                    collider.height;

                if (
                    playerHeadY <= colliderBaseY ||
                    playerFeetY >= colliderTopY
                ) {

                    continue;

                }

                const deltaX =
                    position.x - collider.object.position.x;
                const deltaZ =
                    position.z - collider.object.position.z;
                const minimumDistance =
                    PLAYER_CONFIG.collisionRadius +
                    collider.radius +
                    PLAYER_CONFIG.collisionSkin;
                const distanceSquared =
                    deltaX * deltaX + deltaZ * deltaZ;

                if (distanceSquared >= minimumDistance * minimumDistance) {

                    continue;

                }

                let normalX;
                let normalZ;
                let distance;

                if (distanceSquared > epsilonSquared) {

                    distance = Math.sqrt(distanceSquared);
                    normalX = deltaX / distance;
                    normalZ = deltaZ / distance;

                } else {

                    const movementX = position.x - previousX;
                    const movementZ = position.z - previousZ;
                    const movementLength = Math.hypot(
                        movementX,
                        movementZ
                    );

                    if (movementLength > PLAYER_CONFIG.collisionEpsilon) {

                        normalX = -movementX / movementLength;
                        normalZ = -movementZ / movementLength;

                    } else {

                        normalX = 1;
                        normalZ = 0;

                    }

                    distance = 0;

                }

                const penetration = minimumDistance - distance;

                position.x += normalX * penetration;
                position.z += normalZ * penetration;

                collided = true;
                resolvedCollision = true;

            }

            if (!resolvedCollision) {

                break;

            }

        }

        return collided;

    }

    #resolvePlayerPair(firstPlayer, secondPlayer) {

        if (!firstPlayer?.model || !secondPlayer?.model) {

            return false;

        }

        const firstPosition = firstPlayer.model.position;
        const secondPosition = secondPlayer.model.position;
        const firstFeetY = firstPosition.y - firstPlayer.groundOffset;
        const secondFeetY = secondPosition.y - secondPlayer.groundOffset;
        const firstHeadY = firstFeetY + PLAYER_CONFIG.collisionHeight;
        const secondHeadY = secondFeetY + PLAYER_CONFIG.collisionHeight;

        if (firstHeadY <= secondFeetY || secondHeadY <= firstFeetY) {

            return false;

        }

        let deltaX = secondPosition.x - firstPosition.x;
        let deltaZ = secondPosition.z - firstPosition.z;
        let distance = Math.hypot(deltaX, deltaZ);
        const minimumDistance =
            PLAYER_CONFIG.collisionRadius * 2 +
            PLAYER_CONFIG.collisionSkin;

        if (distance >= minimumDistance) {

            return false;

        }

        if (distance <= PLAYER_CONFIG.collisionEpsilon) {

            deltaX = 1;
            deltaZ = 0;
            distance = 1;

        }

        const correction = (minimumDistance - distance) * 0.5;
        const normalX = deltaX / distance;
        const normalZ = deltaZ / distance;

        firstPosition.x -= normalX * correction;
        firstPosition.z -= normalZ * correction;
        secondPosition.x += normalX * correction;
        secondPosition.z += normalZ * correction;

        return true;

    }

}

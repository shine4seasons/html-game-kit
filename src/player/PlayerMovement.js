import { PLAYER_CONFIG } from "../config/GameConfig.js";

/**
 * ============================================================
 * Player Movement
 * ------------------------------------------------------------
 * Handles movement only.
 *
 * Responsibilities
 * ----------------
 * - Read movement vector
 * - Move player
 * - Rotate player
 *
 * Does NOT
 * --------
 * - Play animations
 * - Read keyboard
 * - Control camera
 * ============================================================
 */

export class PlayerMovement {

    /**
     * @param {THREE.Object3D} object
     */
    constructor(object) {

        this.object = object;

    }

    /**
     * Update movement.
     *
     * @param {Object} direction
     * @param {number} delta
     * @param {boolean} sprint
     */
    update(direction, delta, sprint) {

        const speed = sprint
            ? PLAYER_CONFIG.sprintSpeed
            : PLAYER_CONFIG.walkSpeed;

        if (direction.x === 0 && direction.z === 0) {

            return;

        }

        this.object.position.x += direction.x * speed * delta;

        this.object.position.z += direction.z * speed * delta;

        this.rotate(direction, delta);

    }

    /**
     * Smoothly rotate towards movement direction.
     */
    rotate(direction, delta) {

        const target = Math.atan2(direction.x, direction.z);

        this.object.rotation.y +=
            (target - this.object.rotation.y) *
            PLAYER_CONFIG.rotationSpeed *
            delta;

    }

}
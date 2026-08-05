import { PLAYER_CONFIG } from "../config/GameConfig.js";
import * as THREE from "three";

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
 * @param {THREE.Vector3} direction
 * @param {number} delta
 * @param {boolean} sprint
 * @param {number|null} speedOverride
 */
update(direction, delta, sprint, speedOverride = null) {

    const speed = speedOverride ?? (
        sprint
            ? PLAYER_CONFIG.sprintSpeed
            : PLAYER_CONFIG.walkSpeed
    );

    if (direction.lengthSq() === 0) {

        return;

    }

    this.object.position.addScaledVector(
        direction,
        speed * delta
    );

    this.rotate(direction, delta);

    }

    /**
     * Smoothly rotate towards movement direction.
     */
    /**
 * Rotate toward movement direction.
 *
 * @param {THREE.Vector3} direction
 * @param {number} delta
 */
rotate(direction, delta) {

    const target = Math.atan2(
        direction.x,
        direction.z
    );

    let deltaAngle =
        target - this.object.rotation.y;

    while (deltaAngle > Math.PI) {

        deltaAngle -= Math.PI * 2;

    }

    while (deltaAngle < -Math.PI) {

        deltaAngle += Math.PI * 2;

    }

    this.object.rotation.y +=
        deltaAngle *
        PLAYER_CONFIG.rotationSpeed *
        delta;

    }

}

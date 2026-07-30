/**
 * ============================================================
 * Camera Controller
 * ------------------------------------------------------------
 * Third-person follow camera.
 *
 * Responsibilities
 * ----------------
 * - Follow target
 * - Rotate around target
 * - Zoom
 *
 * Does NOT
 * --------
 * - Read keyboard
 * - Handle collisions
 * ============================================================
 */

import * as THREE from "three";
import { CAMERA_CONFIG } from "../config/GameConfig.js";

export class CameraController {

    /**
     * @param {THREE.Camera} camera
     * @param {InputManager} input
     */
    constructor(camera, input) {

        this.camera = camera;

        this.input = input;

        this.target = null;

        this.yaw = 0;

        this.pitch = 20 * Math.PI / 180;

        this.distance = CAMERA_CONFIG.distance;

        this.offset = new THREE.Vector3(
            0,
            CAMERA_CONFIG.height,
            0
        );

    }

    /**
     * Player to follow.
     *
     * @param {THREE.Object3D} object
     */
    setTarget(object) {

        this.target = object;

    }

    /**
     * Update camera.
     *
     * @param {number} delta
     */
    update(delta) {

        if (!this.target) {

            return;

        }

        const look = this.input.consumeLookDelta();

        this.yaw -= look.x * CAMERA_CONFIG.sensitivity;

        this.pitch -= look.y * CAMERA_CONFIG.sensitivity;

        this.pitch = Math.max(

            -1.2,

            Math.min(1.2, this.pitch)

        );

        const targetPosition = this.target.position.clone();

        targetPosition.add(this.offset);

        const x =
            Math.sin(this.yaw) *
            Math.cos(this.pitch);

        const y =
            Math.sin(this.pitch);

        const z =
            Math.cos(this.yaw) *
            Math.cos(this.pitch);

        const direction = new THREE.Vector3(x, y, z);

        const desiredPosition = targetPosition.clone();

        desiredPosition.addScaledVector(

            direction,

            this.distance

        );

        this.camera.position.lerp(

            desiredPosition,

            CAMERA_CONFIG.smoothness * delta

        );

        this.camera.lookAt(targetPosition);

    }

}
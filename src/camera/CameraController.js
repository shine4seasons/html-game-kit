/**
 * Third-person follow, orbit, and zoom camera.
 */
import * as THREE from "three";
import { CAMERA_CONFIG } from "../config/GameConfig.js";

export class CameraController {

    constructor(camera, input) {

        this.camera = camera;
        this.input = input;
        this.target = null;
        this.yaw = 0;
        this.pitch = THREE.MathUtils.degToRad(20);
        this.distance = CAMERA_CONFIG.distance;
        this.targetDistance = this.distance;
        this.offset = new THREE.Vector3(0, CAMERA_CONFIG.height, 0);
        this.sensitivity = CAMERA_CONFIG.sensitivity;

        this.targetPosition = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.desiredPosition = new THREE.Vector3();
        this.forward = new THREE.Vector3();
        this.right = new THREE.Vector3();
        this.worldUp = new THREE.Vector3(0, 1, 0);

    }

    setTarget(object) {

        this.target = object;

    }

    update(delta) {

        if (!this.target) {

            return;

        }

        const look = this.input.consumeLookDelta();

        this.yaw -= look.x * this.sensitivity;
        this.pitch += look.y * this.sensitivity;
        this.pitch = THREE.MathUtils.clamp(this.pitch, -1.2, 1.2);

        const targetPosition = this.targetPosition
            .copy(this.target.position)
            .add(this.offset);

        this.direction.set(
            Math.sin(this.yaw) * Math.cos(this.pitch),
            Math.sin(this.pitch),
            Math.cos(this.yaw) * Math.cos(this.pitch)
        );

        this.distance = this.targetDistance;

        this.desiredPosition
            .copy(targetPosition)
            .addScaledVector(this.direction, this.distance);

        this.camera.position.lerp(
            this.desiredPosition,
            CAMERA_CONFIG.smoothness * delta
        );
        this.camera.lookAt(targetPosition);

    }

    snapToTarget() {

        if (!this.target) {

            return;

        }

        const targetPosition = this.targetPosition
            .copy(this.target.position)
            .add(this.offset);

        this.direction.set(
            Math.sin(this.yaw) * Math.cos(this.pitch),
            Math.sin(this.pitch),
            Math.cos(this.yaw) * Math.cos(this.pitch)
        );

        this.distance = this.targetDistance;

        this.desiredPosition
            .copy(targetPosition)
            .addScaledVector(this.direction, this.distance);

        this.camera.position.copy(this.desiredPosition);
        this.camera.lookAt(targetPosition);

    }

    setSensitivity(value) {

        this.sensitivity = value;

    }

    setDistance(distance) {

        this.targetDistance = THREE.MathUtils.clamp(
            distance,
            CAMERA_CONFIG.minDistance,
            CAMERA_CONFIG.maxDistance
        );

    }

    getForward() {

        this.camera.getWorldDirection(this.forward);
        this.forward.y = 0;

        if (this.forward.lengthSq() > 0) {

            this.forward.normalize();

        }

        return this.forward;

    }

    getRight() {

        return this.right
            .crossVectors(this.getForward(), this.worldUp)
            .normalize();

    }

}

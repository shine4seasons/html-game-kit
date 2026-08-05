import * as THREE from "three";
import { COMBAT_CONFIG } from "../config/GameConfig.js";

/**
 * Stationary controller that faces a target and attacks on a timer.
 */
export class AutoAttackController {

    constructor(player, target) {

        this.player = player;
        this.target = target;
        this.enabled = true;
        this.attackTimer = COMBAT_CONFIG.autoAttackInitialDelay;
        this.moveDirection = new THREE.Vector3();

        this.command = {
            moveDirection: this.moveDirection,
            sprint: false,
            jumpPressed: false,
            attackPressed: false,
            rollPressed: false,
            interactPressed: false
        };

    }

    setEnabled(enabled) {

        this.enabled = enabled;

    }

    reset() {

        this.attackTimer = COMBAT_CONFIG.autoAttackInitialDelay;

    }

    update(delta) {

        const hasLivingTarget =
            this.target?.model &&
            !this.target.isDead();

        if (
            this.enabled &&
            hasLivingTarget &&
            !this.player.isDead() &&
            !this.player.isActionLocked()
        ) {

            this.#faceTarget(delta);

        }

        this.command.attackPressed = false;

        if (this.enabled && hasLivingTarget && !this.player.isDead()) {

            this.attackTimer -= delta;

            if (this.attackTimer <= 0) {

                this.command.attackPressed = true;
                this.attackTimer = COMBAT_CONFIG.autoAttackInterval;

            }

        }

        this.player.update(this.command, delta);

    }

    #faceTarget(delta) {

        const deltaX =
            this.target.model.position.x -
            this.player.model.position.x;
        const deltaZ =
            this.target.model.position.z -
            this.player.model.position.z;

        if (deltaX * deltaX + deltaZ * deltaZ <= 0.000001) {

            return;

        }

        const targetRotation = Math.atan2(deltaX, deltaZ);
        let rotationDelta =
            targetRotation - this.player.model.rotation.y;

        while (rotationDelta > Math.PI) {

            rotationDelta -= Math.PI * 2;

        }

        while (rotationDelta < -Math.PI) {

            rotationDelta += Math.PI * 2;

        }

        const rotationAlpha = 1 - Math.exp(
            -COMBAT_CONFIG.autoTurnSpeed * delta
        );

        this.player.model.rotation.y += rotationDelta * rotationAlpha;

    }

}

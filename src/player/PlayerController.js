import * as THREE from "three";

/**
 * Translates an input source into commands understood by Player.
 */
export class PlayerController {

    constructor(player, input, cameraController) {

        this.player = player;
        this.input = input;
        this.cameraController = cameraController;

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

    update(delta) {

        const movement = this.input.getMovementVector();
        const forward = this.cameraController.getForward();
        const right = this.cameraController.getRight();

        this.moveDirection.set(0, 0, 0);
        this.moveDirection.addScaledVector(forward, -movement.z);
        this.moveDirection.addScaledVector(right, movement.x);

        if (this.moveDirection.lengthSq() > 1) {

            this.moveDirection.normalize();

        }

        this.command.sprint = this.input.isSprintPressed();
        this.command.jumpPressed = this.input.wasJumpPressed();
        this.command.attackPressed = this.input.wasAttackPressed?.() ?? false;
        this.command.rollPressed = this.input.wasRollPressed?.() ?? false;
        this.command.interactPressed = this.input.wasInteractPressed?.() ?? false;

        this.player.update(this.command, delta);
        this.input.endFrame?.();

    }

}

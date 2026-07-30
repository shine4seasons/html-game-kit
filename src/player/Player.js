import { PlayerMovement } from "./PlayerMovement.js";
import { PlayerAnimator } from "./PlayerAnimator.js";
import { PlayerStateMachine } from "./PlayerStateMachine.js";
import { PLAYER_STATE } from "./PlayerState.js";

/**
 * ============================================================
 * Player
 * ------------------------------------------------------------
 * Main player controller.
 *
 * This class combines smaller player systems together.
 *
 * It should remain small and readable.
 * ============================================================
 */

export class Player {

    /**
     * @param {THREE.Object3D} model
     */
    constructor(model) {

        this.model = model;

        this.stateMachine = new PlayerStateMachine();

        this.movement = new PlayerMovement(model);

        this.animator = new PlayerAnimator();

    }

    /**
     * Update player.
     *
     * @param {InputManager} input
     * @param {number} delta
     */
    update(input, delta) {

        const direction = input.getMovementVector();

        const sprint = input.isSprintPressed();

        this.movement.update(direction, delta, sprint);

        const moving = direction.x !== 0 || direction.z !== 0;

        if (!moving) {

            this.stateMachine.set(PLAYER_STATE.IDLE);

            this.animator.play("Idle");

        } else if (sprint) {

            this.stateMachine.set(PLAYER_STATE.RUN);

            this.animator.play("Run");

        } else {

            this.stateMachine.set(PLAYER_STATE.WALK);

            this.animator.play("Walk");

        }

        this.animator.update(delta);

    }

}
import { PLAYER_STATE } from "./PlayerState.js";

/**
 * ============================================================
 * Player State Machine
 * ------------------------------------------------------------
 * Controls the current logical player state.
 *
 * This class DOES NOT play animations.
 * It only decides which state the player is currently in.
 * ============================================================
 */

export class PlayerStateMachine {

    constructor() {

        this.current = PLAYER_STATE.IDLE;

        this.previous = null;

    }

    /**
     * Change current state.
     *
     * @param {string} state
     */
    set(state) {

        if (state === this.current) {

            return;

        }

        this.previous = this.current;

        this.current = state;

    }

    /**
     * Returns true if current state matches.
     *
     * @param {string} state
     */
    is(state) {

        return this.current === state;

    }

}
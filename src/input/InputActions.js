/**
 * ============================================================
 * Input Actions
 * ------------------------------------------------------------
 * Every gameplay system should use these actions instead of
 * reading keyboard keys directly.
 *
 * Example:
 *
 * Input.isPressed(ACTIONS.JUMP)
 *
 * instead of
 *
 * event.code === "Space"
 * ============================================================
 */

export const ACTIONS = Object.freeze({

    MOVE_FORWARD: "move_forward",

    MOVE_BACKWARD: "move_backward",

    MOVE_LEFT: "move_left",

    MOVE_RIGHT: "move_right",

    JUMP: "jump",

    SPRINT: "sprint",

    CROUCH: "crouch",

    ATTACK: "attack",

    ROLL: "roll",

    INTERACT: "interact",

    PAUSE: "pause"

});

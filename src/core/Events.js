/**
 * Global event names.
 *
 * Every event used inside the project
 * should be declared here.
 */

export const EVENTS = Object.freeze({

    // Player

    PLAYER_SPAWN: "player:spawn",

    PLAYER_MOVE: "player:move",

    PLAYER_STOP: "player:stop",

    PLAYER_JUMP: "player:jump",

    PLAYER_DAMAGE: "player:damage",

    PLAYER_DIED: "player:died",

    // Camera

    CAMERA_ROTATE: "camera:rotate",

    CAMERA_ZOOM: "camera:zoom",

    // UI

    UI_OPEN: "ui:open",

    UI_CLOSE: "ui:close",

    // Audio

    AUDIO_PLAY: "audio:play",

    AUDIO_STOP: "audio:stop",

    // Game

    GAME_START: "game:start",

    GAME_PAUSE: "game:pause",

    GAME_RESUME: "game:resume",

    GAME_OVER: "game:over"

});
/**
 * ============================================================
 * HTML5 Game Starter Kit
 * ------------------------------------------------------------
 * Global configuration.
 *
 * All tweakable values should live here instead of being
 * hardcoded throughout the project.
 *
 * This makes the template much easier for customers to modify.
 * ============================================================
 */

export const GAME_CONFIG = Object.freeze({

    debug: false,

    version: "1.0.0",

    title: "HTML5 Game Starter Kit",

    targetFPS: 60,

    fixedTimeStep: 1 / 60,

    enableStats: false

});

export const PLAYER_CONFIG = Object.freeze({

    walkSpeed: 4,

    sprintSpeed: 7,

    jumpForce: 6,

    gravity: 20,

    rotationSpeed: 12

});

export const CAMERA_CONFIG = Object.freeze({

    distance: 6,

    minDistance: 3,

    maxDistance: 12,

    height: 2,

    sensitivity: 0.002,

    smoothness: 12

});

export const INPUT_CONFIG = Object.freeze({

    mouseSensitivity: 1,

    invertY: false,

    enableGamepad: true,

    enableKeyboard: true,

    enableTouch: true,

    enableVirtualJoystick: true

});

export const WORLD_CONFIG = Object.freeze({

    gravity: -9.81,

    floorHeight: 0

});

export const UI_CONFIG = Object.freeze({

    fadeDuration: 0.25

});
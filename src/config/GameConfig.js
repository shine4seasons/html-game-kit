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

    maxFixedUpdatesPerFrame: 4,

    enableStats: false

});

export const PLAYER_CONFIG = Object.freeze({

    walkSpeed: 4,

    sprintSpeed: 10,

    jumpForce: 15,

    gravity: 30,

    fallAnimationVelocityThreshold: -20,

    rotationSpeed: 12,

    maxSlopeAngle: 55,

    maxStepHeight: 0.55,

    groundSnapDistance: 0.45,

    collisionRadius: 0.4,

    collisionHeight: 1.8,

    collisionSkin: 0.02,

    collisionResolveIterations: 4,

    collisionEpsilon: 0.0001,

    respawnAnimationFadeDuration: 0.1,

    attackDuration: 1.18,

    rollDuration: 1.5,

    rollSpeed: 8.5

});

export const COMBAT_CONFIG = Object.freeze({

    maxHealth: 100,

    hitboxRadius: 0.45,

    hitboxHeight: 1.8,

    attackRange: 1.1,

    attackArcDegrees: 120,

    attackDamage: 20,

    attackImpactTime: 0.38,

    hitDuration: 0.6,

    playerRespawnDelay: 1.5,

    autoAttackInterval: 2.5,

    autoAttackInitialDelay: 1.25,

    autoTurnSpeed: 10

});

export const PLAYER_ASSET_CONFIG = Object.freeze({

    modelPaths: Object.freeze([
        "src/assets/models/player.glb",
        "src/assets/models/player.fbx"
    ]),

    scale: 1,

    rotationY: 0,

    animationNames: Object.freeze({

        idle: ["Idle", "idle", "IDLE"],

        walk: ["Walk", "walk", "WALK"],

        run: ["Run", "run", "RUN"],

        attack: ["Attack", "attack", "ATTACK"],

        hit: ["Hit", "hit", "ReceiveDamage"],

        death: ["Death", "death", "DEATH"]

    })

});

export const CAMERA_CONFIG = Object.freeze({

    distance: 6,

    minDistance: 3,

    maxDistance: 22,

    height: 2,

    sensitivity: 0.006,

    smoothness: 12

});

export const LOCAL_PVP_CONFIG = Object.freeze({

    playerCount: 2,

    gamepadIndex: 0,

    spawnOffsetX: 1.5,

    cameraDistanceFactor: 0.55,

    cameraTargetSmoothness: 10,

    playerTints: Object.freeze([
        0x9fd4ff,
        0xffa08f
    ]),

    placeholderColors: Object.freeze([
        0x4ca6ff,
        0xff6b57
    ])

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

    floorHeight: 0,

    respawnBelowY: -25

});

export const UI_CONFIG = Object.freeze({

    fadeDuration: 0.25

});

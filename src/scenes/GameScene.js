/**
 * ============================================================
 * Gameplay Scene
 * ============================================================
 */

import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";

import { BaseScene } from "../core/BaseScene.js";

import {
    AutoAttackController,
    Player,
    PlayerController
} from "../player/Index.js";

import { InputManager } from "../input/InputManager.js";

import { CameraController } from "../camera/CameraController.js";

import { AssetLoader } from "../loaders/AssetLoader.js";

import { AudioManager } from "../audio/AudioManager.js";

import { AUDIO_CONFIG } from "../config/AudioConfig.js";

import {
    COMBAT_CONFIG,
    GAME_CONFIG,
    LOCAL_PVP_CONFIG,
    PLAYER_ASSET_CONFIG,
    WORLD_CONFIG
} from "../config/GameConfig.js";

import { TERRAIN_CONFIG } from "../config/TerrainConfig.js";

import { ENVIRONMENT_CONFIG } from "../config/EnvironmentConfig.js";

import { createTerrain } from "../world/Terrain.js";

import { EnvironmentManager } from "../world/EnvironmentManager.js";

import { CollisionManager } from "../world/CollisionManager.js";

import { PlayerHealthHUD } from "../ui/PlayerHealthHUD.js";

import { WorldHealthBar } from "../ui/WorldHealthBar.js";

export class GameScene extends BaseScene {

    constructor(renderer, options = {}) {

        super();

        this.renderer = renderer;

        this.onOpponentRestartAvailabilityChange =
            options.onOpponentRestartAvailabilityChange ?? null;

        this.scene = new THREE.Scene();

        this.scene.background = new THREE.Color(0x9fd4ff);

        this.scene.fog = new THREE.Fog(0x9fd4ff, 18, 60);

        this.camera = new THREE.PerspectiveCamera(

            60,

            window.innerWidth / window.innerHeight,

            0.1,

            500

        );

        this.input = new InputManager();

        this.assetLoader = new AssetLoader();

        this.audioManager = new AudioManager(this.camera);

        this.collisionManager = new CollisionManager();

        this.player = null;

        this.playerPlaceholder = null;

        this.playerModel = null;

        this.playerController = null;

        this.player2 = null;

        this.player2Placeholder = null;

        this.player2Model = null;

        this.player2Controller = null;

        this.playerHealthHUD = null;

        this.player2HealthBar = null;

        this.playerRespawnTimer = null;

        this.opponentDefeated = false;

        this.isActive = false;

        this.cameraController = new CameraController(

            this.camera,

            this.input

        );

        this.terrain = null;

        this.grid = null;

        this.environment = null;

        this.modelScale = PLAYER_ASSET_CONFIG.scale;

        this.spawnPosition = new THREE.Vector3(
            TERRAIN_CONFIG.spawnPosition.x,
            TERRAIN_CONFIG.spawnPosition.y,
            TERRAIN_CONFIG.spawnPosition.z
        );

        this.player2SpawnPosition = this.spawnPosition.clone();
        this.player2SpawnPosition.x += LOCAL_PVP_CONFIG.spawnOffsetX;

    }

    enter() {

        this.isActive = true;

        this.camera.position.set(0, 4, 7);

        const ambient = new THREE.HemisphereLight(
            0xffffff,
            0x4a5b66,
            1.6
        );

        this.scene.add(ambient);

        const sun = new THREE.DirectionalLight(0xffffff, 2.4);
        sun.position.set(6, 10, 4);
        this.scene.add(sun);

        this.terrain = createTerrain(TERRAIN_CONFIG);
        this.scene.add(this.terrain);

        if (GAME_CONFIG.debug) {

            this.grid = new THREE.GridHelper(
                TERRAIN_CONFIG.width,
                36,
                0xffffff,
                0xffffff
            );

            this.grid.material.transparent = true;
            this.grid.material.opacity = 0.14;
            this.grid.position.y = 0.03;
            this.scene.add(this.grid);

        }

        this.playerPlaceholder = this.#createPlayerPlaceholder(
            0xffc857,
            this.spawnPosition
        );
        this.player2Placeholder = this.#createPlayerPlaceholder(
            LOCAL_PVP_CONFIG.placeholderColors[1],
            this.player2SpawnPosition
        );

        this.scene.add(
            this.playerPlaceholder,
            this.player2Placeholder
        );

        this.player = new Player(
            this.playerPlaceholder,
            [],
            null,
            { combat: { teamId: "player-1" } }
        );
        this.player2 = new Player(
            this.player2Placeholder,
            [],
            null,
            { combat: { teamId: "player-2" } }
        );

        this.player.setCollisionManager(this.collisionManager);
        this.player2.setCollisionManager(this.collisionManager);
        this.player.setAudioManager(this.audioManager);
        this.player2.setAudioManager(this.audioManager);

        this.player.setAttackTargets([this.player2]);
        this.player2.setAttackTargets([this.player]);

        this.playerController = new PlayerController(
            this.player,
            this.input,
            this.cameraController
        );
        this.player2Controller = new AutoAttackController(
            this.player2,
            this.player
        );
        this.player2Controller.setEnabled(false);

        this.cameraController.setTarget(this.playerPlaceholder);

        this.player.setGroundCollider(this.terrain);
        this.player.snapToGround();
        this.player2.setGroundCollider(this.terrain);
        this.player2.snapToGround();

        this.playerHealthHUD = new PlayerHealthHUD(this.player);
        this.player2HealthBar = new WorldHealthBar(
            this.scene,
            this.player2
        );

        this.environment = new EnvironmentManager({
            scene: this.scene,
            terrain: this.terrain,
            assetLoader: this.assetLoader,
            collisionManager: this.collisionManager
        });

        void this.#loadSceneAssets();

    }

    update(delta) {

        this.playerController.update(delta);
        this.player2Controller.update(delta);

        this.playerHealthHUD.update();
        this.player2HealthBar.update();

        this.#respawnPlayerIfNeeded(
            this.player,
            this.spawnPosition,
            null,
            true
        );
        this.#respawnPlayerIfNeeded(
            this.player2,
            this.player2SpawnPosition,
            this.player2Controller
        );

        this.#updateDefeatRules(delta);

        this.cameraController.update(delta);

    }

    exit() {

        this.isActive = false;

        this.cameraController.setTarget(null);

        this.environment?.destroy();
        this.collisionManager.clear();

        this.playerHealthHUD?.destroy();
        this.player2HealthBar?.destroy();
        this.audioManager?.destroy();
        this.onOpponentRestartAvailabilityChange?.(false);

        this.scene.clear();

        this.player = null;
        this.playerPlaceholder = null;
        this.playerModel = null;
        this.playerController = null;
        this.player2 = null;
        this.player2Placeholder = null;
        this.player2Model = null;
        this.player2Controller = null;
        this.playerHealthHUD = null;
        this.player2HealthBar = null;
        this.playerRespawnTimer = null;
        this.opponentDefeated = false;
        this.terrain = null;
        this.grid = null;
        this.environment = null;

    }

    async #loadSceneAssets() {

        await this.loadPlayerModels();

        if (!this.isActive) {

            return;

        }

        void this.audioManager?.load(
            AUDIO_CONFIG,
            this.assetLoader
        );

        await this.environment?.load(ENVIRONMENT_CONFIG);

    }

    async loadPlayerModels() {

        try {

            const asset = await this.assetLoader.loadFirstAvailableModel(
                PLAYER_ASSET_CONFIG.modelPaths
            );

            if (!this.isActive) {

                return;

            }

            const source = asset.scene ?? asset;

            if (!source) {

                throw new Error("Loaded player asset does not contain a model.");
            }

            const model = cloneSkeleton(source);
            const player2Model = cloneSkeleton(source);

            model.scale.setScalar(this.modelScale);
            model.rotation.y = PLAYER_ASSET_CONFIG.rotationY;
            model.position.copy(
                this.playerPlaceholder?.position ?? this.spawnPosition
            );

            player2Model.scale.setScalar(this.modelScale);
            player2Model.rotation.y = PLAYER_ASSET_CONFIG.rotationY;
            player2Model.position.copy(
                this.player2Placeholder?.position ?? this.player2SpawnPosition
            );

            this.#configurePlayerModel(model);
            this.#configurePlayerModel(
                player2Model,
                LOCAL_PVP_CONFIG.playerTints[1]
            );

            this.scene.add(model, player2Model);

            if (this.playerPlaceholder) {

                this.scene.remove(this.playerPlaceholder);

            }

            if (this.player2Placeholder) {

                this.scene.remove(this.player2Placeholder);

            }

            this.player.setModel(
                model,
                asset.animations ?? [],
                PLAYER_ASSET_CONFIG.animationNames
            );

            this.player.setGroundCollider(this.terrain);
            this.player.snapToGround();

            this.player2.setModel(
                player2Model,
                asset.animations ?? [],
                PLAYER_ASSET_CONFIG.animationNames
            );

            this.player2.setGroundCollider(this.terrain);
            this.player2.snapToGround();

            this.playerModel = model;
            this.player2Model = player2Model;

            this.cameraController.setTarget(model);

            this.player2Controller.setEnabled(true);
            this.player2Controller.reset();

            this.playerPlaceholder = null;
            this.player2Placeholder = null;

        } catch (error) {

            console.warn("Failed to load player model:", error);

        }

    }

    setModelScale(scale) {

        this.modelScale = scale;

        if (this.playerModel) {

            this.playerModel.scale.setScalar(scale);
            this.player.refreshGroundOffset();
            this.player.snapToGround();

        }

        if (this.player2Model) {

            this.player2Model.scale.setScalar(scale);
            this.player2.refreshGroundOffset();
            this.player2.snapToGround();

        }

        if (this.playerPlaceholder) {

            this.playerPlaceholder.scale.setScalar(scale);
            this.player.refreshGroundOffset();
            this.player.snapToGround();

        }

        if (this.player2Placeholder) {

            this.player2Placeholder.scale.setScalar(scale);
            this.player2.refreshGroundOffset();
            this.player2.snapToGround();

        }

    }

    setCameraSensitivity(value) {

        this.cameraController.setSensitivity(value);

    }

    refreshEnvironmentPlacement() {

        this.environment?.refreshTerrainPlacement();

    }

    restartOpponent() {

        if (!this.player2?.isDead()) {

            return false;

        }

        this.player2.respawn(this.player2SpawnPosition);
        this.player2Controller?.setEnabled(true);
        this.player2Controller?.reset();
        this.opponentDefeated = false;
        this.onOpponentRestartAvailabilityChange?.(false);

        return true;

    }

    #updateDefeatRules(delta) {

        if (this.player?.isDead()) {

            if (this.playerRespawnTimer === null) {

                this.playerRespawnTimer =
                    COMBAT_CONFIG.playerRespawnDelay;

            }

            this.playerRespawnTimer -= delta;

            if (this.playerRespawnTimer <= 0) {

                this.player.respawn(this.spawnPosition);
                this.player2Controller?.reset();
                this.playerRespawnTimer = null;
                this.cameraController.snapToTarget();

            }

        } else {

            this.playerRespawnTimer = null;

        }

        if (this.player2?.isDead() && !this.opponentDefeated) {

            this.opponentDefeated = true;
            this.player2Controller?.setEnabled(false);
            this.onOpponentRestartAvailabilityChange?.(true);

        }

    }

    #respawnPlayerIfNeeded(
        player,
        spawnPosition,
        controller = null,
        snapCamera = false
    ) {

        if (!player?.model) {

            return;

        }

        if (player.model.position.y >= WORLD_CONFIG.respawnBelowY) {

            return;

        }

        player.respawn(spawnPosition);
        controller?.reset();

        if (snapCamera) {

            this.cameraController.snapToTarget();

        }

    }

    #createPlayerPlaceholder(color, position) {

        const placeholder = new THREE.Mesh(
            new THREE.BoxGeometry(1, 1, 1),
            new THREE.MeshStandardMaterial({
                color,
                roughness: 0.55,
                metalness: 0.05
            })
        );

        placeholder.position.copy(position);

        return placeholder;

    }

    #configurePlayerModel(model, tint = null) {

        const tintColor = tint === null
            ? null
            : new THREE.Color(tint);

        model.traverse((child) => {

            if (!child.isMesh) {

                return;

            }

            child.castShadow = true;
            child.receiveShadow = true;

            if (!tintColor || !child.material) {

                return;

            }

            const materials = Array.isArray(child.material)
                ? child.material
                : [child.material];

            const tintedMaterials = materials.map((material) => {

                const clone = material.clone();

                if (clone.color) {

                    clone.color.lerp(tintColor, 0.28);

                }

                return clone;

            });

            child.material = Array.isArray(child.material)
                ? tintedMaterials
                : tintedMaterials[0];

        });

    }

    render() {

        this.renderer.render(

            this.scene,

            this.camera

        );

    }

}

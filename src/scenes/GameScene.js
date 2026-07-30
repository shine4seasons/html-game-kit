/**
 * ============================================================
 * Gameplay Scene
 * ============================================================
 */

import * as THREE from "three";

import { BaseScene } from "../core/BaseScene.js";

import { Player } from "../player";

import { InputManager } from "../input/InputManager.js";

import { CameraController } from "../camera/CameraController.js";

export class GameScene extends BaseScene {

    constructor(renderer) {

        super();

        this.renderer = renderer;

        this.scene = new THREE.Scene();

        this.camera = new THREE.PerspectiveCamera(

            60,

            window.innerWidth / window.innerHeight,

            0.1,

            500

        );

        this.input = new InputManager();

        this.player = null;

        this.cameraController = new CameraController(

            this.camera,

            this.input

        );

    }

    enter() {

        const cube = new THREE.Mesh(

            new THREE.BoxGeometry(),

            new THREE.MeshNormalMaterial()

        );

        this.scene.add(cube);

        this.player = new Player(cube);

        this.cameraController.setTarget(cube);

        const light = new THREE.HemisphereLight();

        this.scene.add(light);

    }

    update(delta) {

        this.player.update(

            this.input,

            delta

        );

        this.cameraController.update(delta);

    }

    render() {

        this.renderer.render(

            this.scene,

            this.camera

        );

    }

}
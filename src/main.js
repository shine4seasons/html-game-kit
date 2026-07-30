/**
 * Entry point.
 */

import * as THREE from "three";

import { Game } from "./core/Game.js";

import { GameScene } from "./scenes/GameScene.js";

const renderer = new THREE.WebGLRenderer({

    antialias: true

});

renderer.setSize(

    window.innerWidth,

    window.innerHeight

);

document.body.appendChild(

    renderer.domElement

);

const game = new Game();

game.sceneManager.change(

    new GameScene(renderer)

);

game.start();
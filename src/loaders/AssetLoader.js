/**
 * ============================================================
 * Asset Loader
 * ------------------------------------------------------------
 * Centralized asset loading.
 *
 * Supports:
 * - GLTF
 * - Texture
 * - Audio
 *
 * Loaded assets are cached automatically.
 * ============================================================
 */

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export class AssetLoader {

    constructor() {

        this.gltfLoader = new GLTFLoader();

        this.textureLoader = new THREE.TextureLoader();

        this.audioLoader = new THREE.AudioLoader();

        this.cache = new Map();

    }

    async loadGLTF(path) {

        if (this.cache.has(path)) {

            return this.cache.get(path);

        }

        return new Promise((resolve, reject) => {

            this.gltfLoader.load(

                path,

                gltf => {

                    this.cache.set(path, gltf);

                    resolve(gltf);

                },

                undefined,

                reject

            );

        });

    }

    async loadTexture(path) {

        if (this.cache.has(path)) {

            return this.cache.get(path);

        }

        return new Promise((resolve, reject) => {

            this.textureLoader.load(

                path,

                texture => {

                    this.cache.set(path, texture);

                    resolve(texture);

                },

                undefined,

                reject

            );

        });

    }

}
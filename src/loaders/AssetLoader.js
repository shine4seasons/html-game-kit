/**
 * ============================================================
 * Asset Loader
 * ------------------------------------------------------------
 * Centralized asset loading.
 *
 * Supports:
 * - GLTF
 * - FBX
 * - Texture
 * - Audio
 *
 * Loaded assets are cached automatically.
 * ============================================================
 */

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";

export class AssetLoader {

    constructor() {

        this.gltfLoader = new GLTFLoader();

        this.fbxLoader = new FBXLoader();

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

    async loadFBX(path) {

        if (this.cache.has(path)) {

            return this.cache.get(path);

        }

        return new Promise((resolve, reject) => {

            this.fbxLoader.load(

                path,

                fbx => {

                    this.cache.set(path, fbx);

                    resolve(fbx);

                },

                undefined,

                reject

            );

        });

    }

    async loadModel(path) {

        const extension = path
            .split("?")[0]
            .split("#")[0]
            .split(".")
            .pop()
            ?.toLowerCase();

        if (extension === "fbx") {

            return this.loadFBX(path);

        }

        return this.loadGLTF(path);

    }

    async loadFirstAvailableModel(paths) {

        let lastError = null;

        for (const path of paths) {

            try {

                return await this.loadModel(path);

            } catch (error) {

                lastError = error;

            }

        }

        throw lastError ?? new Error("No model paths were provided.");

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

    async loadAudio(path) {

        if (this.cache.has(path)) {

            return this.cache.get(path);

        }

        return new Promise((resolve, reject) => {

            this.audioLoader.load(

                path,

                buffer => {

                    this.cache.set(path, buffer);

                    resolve(buffer);

                },

                undefined,

                reject

            );

        });

    }

}

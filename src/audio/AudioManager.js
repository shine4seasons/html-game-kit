/**
 * ============================================================
 * Audio Manager
 * ============================================================
 */

import * as THREE from "three";

export class AudioManager {

    constructor(camera) {

        this.listener = new THREE.AudioListener();

        camera.add(this.listener);

        this.sounds = new Map();

    }

    register(name, buffer) {

        const sound = new THREE.Audio(this.listener);

        sound.setBuffer(buffer);

        this.sounds.set(name, sound);

    }

    play(name) {

        const sound = this.sounds.get(name);

        if (!sound) return;

        if (sound.isPlaying) {

            sound.stop();

        }

        sound.play();

    }

    stop(name) {

        const sound = this.sounds.get(name);

        if (!sound) return;

        sound.stop();

    }

}
import * as THREE from "three";

/**
 * Loads and plays non-positional gameplay sounds through pooled voices.
 */
export class AudioManager {

    constructor(camera) {

        this.listener = new THREE.AudioListener();
        this.sounds = new Map();
        this.unlockPromise = null;

        camera.add(this.listener);

        window.addEventListener("pointerdown", this.#handleUnlock, true);
        window.addEventListener("keydown", this.#handleUnlock, true);

    }

    async load(config, assetLoader) {

        this.listener.setMasterVolume(config.masterVolume);

        const entries = Object.entries(config.sounds);

        await Promise.allSettled(
            entries.map(async ([name, soundConfig]) => {

                try {

                    const buffer = await assetLoader.loadAudio(
                        soundConfig.path
                    );

                    this.register(name, buffer, soundConfig);

                } catch (error) {

                    console.warn(
                        `Audio file not loaded: ${soundConfig.path}`,
                        error
                    );

                }

            })
        );

    }

    register(name, buffer, config = {}) {

        const poolSize = Math.max(1, config.poolSize ?? 1);
        const voices = Array.from({ length: poolSize }, () => {

            const voice = new THREE.Audio(this.listener);

            voice.setBuffer(buffer);
            voice.setLoop(config.loop ?? false);
            voice.setVolume(config.volume ?? 1);

            return voice;

        });

        this.sounds.set(name, {
            voices,
            playbackRateVariation:
                config.playbackRateVariation ?? 0
        });

    }

    play(name) {

        const sound = this.sounds.get(name);

        if (!sound) {

            return false;

        }

        if (this.listener.context.state !== "running") {

            void this.unlock().then(() => {

                this.play(name);

            });

            return false;

        }

        const voice =
            sound.voices.find(candidate => !candidate.isPlaying) ??
            sound.voices[0];

        if (voice.isPlaying) {

            voice.stop();

        }

        const variation = sound.playbackRateVariation;
        const playbackRate = variation > 0
            ? 1 + (Math.random() * 2 - 1) * variation
            : 1;

        voice.setPlaybackRate(playbackRate);
        voice.play();

        return true;

    }

    stop(name) {

        const sound = this.sounds.get(name);

        if (!sound) {

            return;

        }

        for (const voice of sound.voices) {

            if (voice.isPlaying) {

                voice.stop();

            }

        }

    }

    async unlock() {

        if (this.listener.context.state === "running") {

            this.#removeUnlockListeners();
            return;

        }

        if (!this.unlockPromise) {

            this.unlockPromise = this.listener.context.resume()
                .then(() => {

                    this.#removeUnlockListeners();

                })
                .finally(() => {

                    this.unlockPromise = null;

                });

        }

        return this.unlockPromise;

    }

    destroy() {

        this.#removeUnlockListeners();

        for (const name of this.sounds.keys()) {

            this.stop(name);

        }

        this.sounds.clear();
        this.listener.removeFromParent();

    }

    #handleUnlock = () => {

        void this.unlock();

    };

    #removeUnlockListeners() {

        window.removeEventListener("pointerdown", this.#handleUnlock, true);
        window.removeEventListener("keydown", this.#handleUnlock, true);

    }

}

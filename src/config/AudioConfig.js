const audioPath = (name) => `src/assets/audio/${name}.mp3`;

const sound = ({
    name,
    volume,
    poolSize = 2,
    playbackRateVariation = 0
}) => Object.freeze({
    path: audioPath(name),
    volume,
    poolSize,
    playbackRateVariation
});

export const AUDIO_CONFIG = Object.freeze({

    masterVolume: 0.8,

    footstepWalkInterval: 0.46,

    footstepRunInterval: 0.3,

    sounds: Object.freeze({

        footstep: sound({
            name: "footstep",
            volume: 0.32,
            poolSize: 4,
            playbackRateVariation: 0.08
        }),

        jump: sound({
            name: "jump",
            volume: 0.45
        }),

        land: sound({
            name: "land",
            volume: 0.5,
            poolSize: 3,
            playbackRateVariation: 0.04
        }),

        attack: sound({
            name: "attack",
            volume: 0.58,
            poolSize: 3,
            playbackRateVariation: 0.03
        }),

        hit: sound({
            name: "hit",
            volume: 0.62,
            poolSize: 3,
            playbackRateVariation: 0.04
        }),

        death: sound({
            name: "death",
            volume: 0.68
        }),

        roll: sound({
            name: "roll",
            volume: 0.42,
            poolSize: 2,
            playbackRateVariation: 0.04
        })

    })

});

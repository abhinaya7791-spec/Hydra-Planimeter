
/* =========================================
   HYDRA PLANIMETER
   PART 29 - SOUND EFFECTS AND GAME POLISH
========================================= */

let gameAudioContext = null;
let gameSoundEnabled = true;
let previousGameState = null;


// Initialize Audio
function initializeGameAudio() {

    if (!gameAudioContext) {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (AudioContextClass) {
            gameAudioContext = new AudioContextClass();
        }
    }

    if (
        gameAudioContext &&
        gameAudioContext.state === "suspended"
    ) {
        gameAudioContext.resume();
    }
}


// Play a single tone
function playTone(frequency, duration, type = "sine", volume = 0.08) {

    if (!gameSoundEnabled) return;

    initializeGameAudio();

    if (!gameAudioContext) return;

    const oscillator = gameAudioContext.createOscillator();
    const gain = gameAudioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(
        volume,
        gameAudioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        gameAudioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(gameAudioContext.destination);

    oscillator.start();
    oscillator.stop(gameAudioContext.currentTime + duration);
}


// Sound Effects
function playGameSound(soundName) {

    if (!gameSoundEnabled) return;

    switch (soundName) {

        case "start":
            playTone(440, 0.12);
            setTimeout(() => playTone(660, 0.16), 120);
            break;

        case "pause":
            playTone(300, 0.18);
            break;

        case "resume":
            playTone(520, 0.14);
            break;

        case "win":
            playTone(523, 0.18);
            setTimeout(() => playTone(659, 0.18), 180);
            setTimeout(() => playTone(784, 0.30), 360);
            break;

        case "lose":
            playTone(260, 0.25, "triangle");
            setTimeout(
                () => playTone(190, 0.35, "triangle"),
                250
            );
            break;

        case "restart":
            playTone(380, 0.12);
            setTimeout(() => playTone(500, 0.12), 130);
            break;

        case "menu":
            playTone(500, 0.12);
            setTimeout(() => playTone(350, 0.18), 140);
            break;
    }
}


// Toggle Sound
function toggleGameSound() {

    gameSoundEnabled = !gameSoundEnabled;

    updateSoundButton();

    if (gameSoundEnabled) {
        initializeGameAudio();
        playGameSound("resume");
    }

    console.log(
        "Game Sound:",
        gameSoundEnabled ? "ON" : "OFF"
    );
}


// Update optional sound button
function updateSoundButton() {

    const soundButton =
        document.getElementById("soundButton");

    if (soundButton) {
        soundButton.textContent =
            gameSoundEnabled ? "Sound: ON" : "Sound: OFF";
    }
}


// Detect Game State Changes
function monitorGameSound() {

    if (typeof gameState === "undefined") return;

    if (previousGameState === null) {
        previousGameState = gameState;
        return;
    }

    if (previousGameState !== gameState) {

        switch (gameState) {

            case "playing":
                playGameSound(
                    previousGameState === "paused"
                        ? "resume"
                        : "start"
                );
                break;

            case "paused":
                playGameSound("pause");
                break;

            case "won":
                playGameSound("win");
                break;

            case "lost":
                playGameSound("lose");
                break;

            case "menu":
                playGameSound("menu");
                break;
        }

        previousGameState = gameState;
    }
}


// Keyboard and Button Controls
function initializeGameSound() {

    // First user interaction enables browser audio
    document.addEventListener("pointerdown", function() {
        initializeGameAudio();
    }, { once: true });

    document.addEventListener("keydown", function(event) {

        if (event.key.toLowerCase() === "v") {
            toggleGameSound();
        }

        initializeGameAudio();

    });

    const soundButton =
        document.getElementById("soundButton");

    if (soundButton) {
        soundButton.addEventListener(
            "click",
            toggleGameSound
        );
    }

    updateSoundButton();

    // Monitor game state
    setInterval(monitorGameSound, 150);

    console.log("Hydra Planimeter Part 29: Sound System Ready!");
}


// Initialize
document.addEventListener(
    "DOMContentLoaded",
    initializeGameSound
);


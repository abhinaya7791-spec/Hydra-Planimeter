
"use strict";

/* =====================================================
   G1087 HYDRA PLANIMETER
   AUDIO EFFECTS ONLY
   Does not change game mechanics
===================================================== */

(() => {
  let audioContext = null;
  let soundEnabled = true;
  let lastWheelSound = 0;
  let lastResultSound = "";

  const $ = (id) => document.getElementById(id);

  function unlockAudio() {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    if (!audioContext) {
      audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }
  }

  function tone(
    frequency,
    duration = 0.1,
    volume = 0.045,
    type = "sine",
    delay = 0
  ) {
    if (!soundEnabled) return;

    unlockAudio();
    if (!audioContext) return;

    const startTime = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(
      volume,
      startTime + 0.012
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
  }

  function playEffect(name) {
    if (!soundEnabled) return;

    switch (name) {
      case "click":
        tone(620, 0.055, 0.025);
        break;

      case "start":
        tone(440, 0.12, 0.04);
        tone(660, 0.16, 0.04, "sine", 0.11);
        break;

      case "wheel":
        tone(260, 0.045, 0.012, "triangle");
        break;

      case "seal":
        tone(420, 0.1, 0.04, "triangle");
        tone(620, 0.15, 0.035, "sine", 0.09);
        break;

      case "pause":
        tone(330, 0.16, 0.04);
        break;

      case "resume":
        tone(520, 0.12, 0.04);
        tone(700, 0.13, 0.035, "sine", 0.1);
        break;

      case "win":
        tone(523, 0.2, 0.05);
        tone(659, 0.22, 0.05, "sine", 0.16);
        tone(784, 0.32, 0.055, "sine", 0.34);
        tone(1046, 0.4, 0.035, "sine", 0.56);
        break;

      case "lose":
        tone(300, 0.22, 0.045, "triangle");
        tone(220, 0.3, 0.04, "triangle", 0.2);
        break;

      case "toggleOn":
        tone(520, 0.1, 0.04);
        tone(760, 0.13, 0.035, "sine", 0.1);
        break;
    }
  }

  function updateSoundButton() {
    const button = $("soundToggle");
    if (!button) return;

    button.setAttribute(
      "aria-pressed",
      soundEnabled ? "true" : "false"
    );

    button.textContent = soundEnabled ? "ON" : "OFF";
    button.classList.toggle("enabled", soundEnabled);
  }

  function initializeSound() {
    const soundButton = $("soundToggle");

    if (soundButton) {
      soundButton.addEventListener("click", () => {
        // The original game click handler runs first.
        soundEnabled =
          soundButton.textContent.trim().toUpperCase() === "ON";

        updateSoundButton();

        if (soundEnabled) {
          unlockAudio();
          playEffect("toggleOn");
        }
      });
    }

    document.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button || button.id === "soundToggle") return;

      if (button.disabled) return;

      const soundMap = {
        homeStartBtn: "start",
        sealBtn: "seal",
        gamePauseBtn: "pause",
        resumeBtn: "resume",
        pauseRestartBtn: "start",
        restartBtn: "start",
        resultReplayBtn: "start",
        clearBtn: "click",
        gameExitBtn: "click",
        levelBackBtn: "click",
        settingsBackBtn: "click",
        settingsHomeBtn: "click",
        resultNextBtn: "start",
        resultLevelsBtn: "click",
        resultHomeBtn: "click"
      };

      playEffect(soundMap[button.id] || "click");
    });

    // Unlock browser audio after the first user interaction.
    document.addEventListener("pointerdown", unlockAudio, {
      once: true
    });

    document.addEventListener("keydown", unlockAudio, {
      once: true
    });

    // Wheel movement feedback for keyboard controls.
    window.addEventListener("keydown", (event) => {
      const movementKeys = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "w",
        "a",
        "s",
        "d"
      ];

      if (!movementKeys.includes(event.key)) return;
      if (!$("gameScreen")?.classList.contains("active")) return;

      const now = performance.now();

      if (now - lastWheelSound > 170) {
        lastWheelSound = now;
        playEffect("wheel");
      }
    });

    // Wheel movement feedback while dragging on the canvas.
    const canvas = $("gameCanvas");

    canvas?.addEventListener("pointermove", (event) => {
      if (event.buttons !== 1) return;

      const now = performance.now();

      if (now - lastWheelSound > 170) {
        lastWheelSound = now;
        playEffect("wheel");
      }
    });

    // Detect the existing result screen without changing game logic.
    const resultScreen = $("resultScreen");

    if (resultScreen) {
      const observer = new MutationObserver(() => {
        const isVisible =
          !resultScreen.classList.contains("hidden");

        if (!isVisible) {
          lastResultSound = "";
          return;
        }

        const title = $("resultTitle")?.textContent || "";

        if (
          title.includes("Boundary Secured") &&
          lastResultSound !== "win"
        ) {
          lastResultSound = "win";
          playEffect("win");
        } else if (
          title.includes("Time Expired") &&
          lastResultSound !== "lose"
        ) {
          lastResultSound = "lose";
          playEffect("lose");
        }
      });

      observer.observe(resultScreen, {
        attributes: true,
        childList: true,
        subtree: true,
        characterData: true
      });
    }

    updateSoundButton();

    console.log("Hydra Planimeter audio effects ready.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeSound);
  } else {
    initializeSound();
  }
})();

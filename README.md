# 💧 Hydra Planimeter

## Project Overview

Hydra Planimeter is a 2D physics-based puzzle game developed using HTML5 Canvas, CSS, and JavaScript.

The player controls a planimeter wheel to move through a canal environment, trace closed boundaries, calculate enclosed areas, and reach the target area while navigating obstacles.

## Game Information

- **Project ID:** G1087
- **Genre:** Puzzle / Physics
- **Game Type:** 2D HTML5 Canvas Game
- **Levels:** 2
- **Canvas Resolution:** 900 × 550

## Game Levels

### Level 1 – Delta Aqueduct
- Target Area: 10
- Explore the canal environment.
- Learn planimeter movement.
- Trace a closed boundary.
- Reach the required target area.

### Level 2 – Floodgate Challenge
- Target Area: 15
- Navigate additional map nodes.
- Handle floodgate obstacles.
- Trace the required boundary.
- Reach the target area to complete the challenge.

## Features

- Interactive 2D Canvas environment
- Planimeter wheel movement
- Keyboard controls
- Mouse drag controls
- Smooth movement with physics
- Friction and acceleration
- Collision detection
- Angled bumper obstacles
- Indirect rebound mechanics
- Boundary tracing system
- Polygon area calculation using the Shoelace Formula
- Target area validation
- Two level maps
- Multiple map nodes
- Floodgate obstacles in Level 2
- Live HUD system
- Score and movement tracking
- Game timer
- Win and lose states
- Restart functionality
- Main menu navigation
- Sound effects
- Level instructions

## Controls

| Key / Action | Function |
|---|---|
| W / Up Arrow | Move up |
| S / Down Arrow | Move down |
| A / Left Arrow | Move left |
| D / Right Arrow | Move right |
| Mouse Drag | Move the planimeter wheel |
| ENTER | Start / Validate |
| P | Pause / Resume |
| R | Restart |
| M | Return to Main Menu |
| H | Toggle Instructions |
| V | Toggle Sound |

## Technologies Used

- HTML5
- CSS3
- JavaScript
- HTML5 Canvas
- Web Audio API

## Project Structure

```text
Hydra-Planimeter/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   ├── levels.js
│   ├── physics.js
│   ├── gameState.js
│   ├── sound.js
│   ├── navigation.js
│   ├── level1Win.js
│   ├── grid.js
│   ├── obstacles.js
│   ├── floodgates.js
│   ├── planimeter.js
│   ├── levelMaps.js
│   ├── areaCalculator.js
│   ├── targetValidation.js
│   ├── levelInstructions.js
│   └── main.js
│
└── README.md
```

## How to Run

1. Download or clone the repository.
2. Extract the project folder.
3. Open the folder in VS Code.
4. Open `index.html` in a browser or use VS Code Live Server.
5. Click START GAME.
6. Follow the on-screen instructions.

## Area Calculation

The game uses the Shoelace Formula to calculate the area enclosed by the traced boundary.

The calculated area is compared with the target area. The level is completed when the calculated area is within the allowed tolerance.

## Project Purpose

This project demonstrates HTML5 Canvas development, JavaScript game programming, physics simulation, collision detection, interactive controls, polygon area calculation, and puzzle game mechanics.

## License

Created for educational and game development purposes.

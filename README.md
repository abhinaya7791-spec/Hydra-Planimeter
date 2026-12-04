
# Hydra Planimeter

A 2D HTML5 Canvas puzzle game where players control a planimeter wheel to trace boundaries and calculate enclosed territory areas.

## About the Project

Hydra Planimeter is a browser-based puzzle game built using HTML, CSS and JavaScript.

The main objective is to guide the planimeter wheel, trace a closed boundary and reach the target area while navigating obstacles.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- HTML5 Canvas
- Web Audio API

## Features

- 2D Canvas game environment
- Keyboard and mouse controls
- Smooth planimeter movement
- Physics and collision detection
- Angled bumper obstacles
- Indirect rebound mechanics
- Boundary tracing
- Polygon area calculation
- Target area validation
- Two playable levels
- Floodgate obstacles
- Score and movement tracking
- Game timer and HUD
- Win and lose screens
- Restart and menu navigation
- Sound effects

## Game Levels

### Level 1 – Delta Aqueduct

- Target area: 10
- Learn planimeter movement and boundary tracing.
- Reach the target area to complete the level.

### Level 2 – Floodgate Challenge

- Target area: 15
- Navigate additional nodes and floodgate obstacles.
- Trace the required area to complete the challenge.

## Controls

| Key / Action | Function |
|---|---|
| W / A / S / D | Move the wheel |
| Arrow Keys | Move the wheel |
| Mouse Drag | Move the wheel |
| P | Pause / Resume |
| Enter | Start / Validate |
| N | Start Level 2 after Level 1 |
| R | Restart |
| M | Return to Main Menu |
| H | Toggle Instructions |
| V | Toggle Sound |

## Project Structure

```text
Hydra-Planimeter/
│
├── assets/
│   └── images/
│       └── sounds/
│
├── css/
│   └── style.css
│
├── js/
│   ├── levels.js
│   ├── physics.js
│   ├── gameState.js
│   ├── grid.js
│   ├── obstacles.js
│   ├── floodgates.js
│   ├── planimeter.js
│   ├── levelMaps.js
│   ├── areaCalculator.js
│   ├── targetValidation.js
│   ├── levelInstructions.js
│   ├── level1Win.js
│   ├── navigation.js
│   ├── sound.js
│   └── main.js
│
├── index.html
└── README.md
```

## How to Run

1. Download or clone this repository.
2. Open the project folder.
3. Open `index.html` using a browser or VS Code Live Server.
4. Click Start Game.
5. Follow the on-screen instructions.

## Testing

Check the following before submitting:

- [ ] Game loads without console errors.
- [ ] Canvas displays correctly.
- [ ] Keyboard movement works.
- [ ] Mouse movement works.
- [ ] Wheel stays inside boundaries.
- [ ] Bumper collisions work.
- [ ] Floodgate collisions work in Level 2.
- [ ] Boundary tracing works.
- [ ] Area calculation updates.
- [ ] Target validation works.
- [ ] Level 1 completion works.
- [ ] Level 2 can be started.
- [ ] Win and lose screens display.
- [ ] Restart works.
- [ ] Main Menu navigation works.
- [ ] Sound ON/OFF works.

## Author

Developed as a JavaScript game development project.

## License

This project is created for educational purposes.
```

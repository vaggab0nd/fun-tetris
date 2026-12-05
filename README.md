# Fun Tetris (and friends)

A collection of small, single-file web games and tools. No build step: open the HTML files in a browser
or host the repo on GitHub Pages.

## What's in here

| Page / tool | What it is | Docs |
|---|---|---|
| 🏠 `index.html` | **Home page**: big buttons for every page below | - |
| ❓ `help.html` | **Help**: how every page works, a glossary of cube words, troubleshooting | - |
| 🎮 `tetris.html` | Tetris in the browser, works on phones | This README |
| 🐍 `tetris.py` | Tetris in the terminal (Python) | This README |
| ⏱ `rubiks.html` | **Cube Lab**: speedcubing timer with WCA-style scrambles, plus a notation trainer | [CUBE_LAB.md](CUBE_LAB.md) |
| 📚 `algorithms.html` | **Alg Trainer**: learn 2-Look, OLL, PLL, F2L, 2x2 Ortega and Roux with a picture for every move, track progress, drill recognition | [CUBE_LAB.md](CUBE_LAB.md) |
| 👆 `fingertricks.html` | **Finger Tricks**: which finger turns each move, triggers, a turns-per-second challenge | [CUBE_LAB.md](CUBE_LAB.md) |
| 🔷 `skewb.html` | **Skewb Lab**: Skewb notation trainer, a 3-algorithm beginner method, and a coach | [CUBE_LAB.md](CUBE_LAB.md) |
| ⬟ `megaminx.html` | **Megaminx Lab**: Megaminx notation trainer and a beginner method | [CUBE_LAB.md](CUBE_LAB.md) |
| 📡 `smartcube.html` | **Smart Cube**: Bluetooth smart cubes (or keyboard), CFOP splits, case recognition, replays | [CUBE_LAB.md](CUBE_LAB.md) |
| 🤖 `solver.html` | **Solver**: scan a cube with the camera, get a ~20 move solution | [CUBE_LAB.md](CUBE_LAB.md) |
| 🏆 `trophies.html` | **Trophies**: XP, achievements, world ranking vs real WCA results | [CUBE_LAB.md](CUBE_LAB.md) |
| 🎵 `spotify-to-apple-music/` | Converts Spotify playlist exports to Apple Music playlists (Node.js) | [its CLAUDE.md](spotify-to-apple-music/CLAUDE.md) |

Start at the home page (`index.html`, the site's front page on GitHub Pages). Every cube page has the same
big menu at the top (Home · Timer · Alg Trainer · Finger Tricks · Skewb · Megaminx · Smart Cube · Solver · Trophies · Help · Tetris),
plus a "❓ How does this page work?" link to that page's help.

---

# Tetris

Available in two versions: terminal-based Python and web-based HTML/JavaScript. Perfect for learning
game development concepts!

## Two Versions Available

### 🐍 Python Terminal Version (`tetris.py`)
- Classic terminal-based gameplay
- ANSI color codes for colorful display
- Keyboard controls (A/D/W/S/Space)
- Great for learning Python and terminal programming

### 🌐 Web Version (`tetris.html`)
- Play in any browser (Chrome, Safari, Firefox, etc.)
- Mobile-friendly with touch controls
- Beautiful gradient UI with responsive design
- Perfect for playing on your phone
- Single HTML file - just open and play!
- Ghost piece, hold, pause, 7-bag randomizer and a saved high score

## Features

- Classic Tetris gameplay with all 7 tetromino pieces (I, O, T, S, Z, J, L)
- Colorful display (ANSI colors for terminal, Canvas for web)
- Progressive difficulty (speed increases with level)
- Score tracking and line clearing
- Hard drop and soft drop mechanics
- Clean, well-commented code for learning

## How to Play

### Web Version (Easiest - Works on Phone!)

1. **Option 1: Open Locally**
   - Simply open `index.html` (the home page) or `tetris.html` in any web browser
   - Double-click the file or drag it into your browser

2. **Option 2: Host on GitHub Pages (Play from Anywhere!)**
   - Push to GitHub
   - Go to Settings → Pages
   - Enable GitHub Pages from your branch
   - Access from `https://yourusername.github.io/fun-tetris/`

3. **Option 3: Deploy to Lovable or Any Static Host**
   - Upload the whole folder to any static hosting service
   - Works on Netlify, Vercel, Lovable, etc.

4. **Option 4: Local Server**
   ```bash
   python3 -m http.server 8000
   # Then open http://localhost:8000 in your browser
   ```

**Web Controls:**
- **Arrow Keys** - Move left/right, rotate (up), soft drop (down)
- **Space** - Hard drop
- **Shift / C** - Hold piece
- **P** - Pause/Resume
- **Touch Buttons** - For mobile play (buttons shown on screen)

### Python Terminal Version

- **A** - Move piece left
- **D** - Move piece right
- **W** - Rotate piece clockwise
- **S** - Soft drop (move down faster)
- **SPACE** - Hard drop (instant drop)
- **P** - Pause/Resume game
- **Q** - Quit game

## Scoring System

- **Single line**: 100 points × level
- **Double lines**: 300 points × level
- **Triple lines**: 500 points × level
- **Tetris (4 lines)**: 800 points × level
- **Hard drop bonus**: 2 points per row dropped

## Learning Journey

This implementation demonstrates several programming concepts:

### Python Version (`tetris.py`)
1. **Object-Oriented Programming**: Classes for Tetromino, TetrisGame, and TetrisUI
2. **Game Loop**: Continuous update and render cycle
3. **Collision Detection**: Checking valid piece positions
4. **Data Structures**: Using 2D lists for the game board
5. **Terminal Control**: ANSI color codes and screen clearing
6. **Input Handling**: Non-blocking keyboard input with termios

### Web Version (`tetris.html`)
1. **HTML5 Canvas**: Drawing graphics in the browser
2. **JavaScript Game Loop**: Using `requestAnimationFrame` for smooth animation
3. **Event Handling**: Keyboard and touch event listeners
4. **CSS Flexbox/Grid**: Responsive layout design
5. **DOM Manipulation**: Updating UI elements dynamically
6. **Mobile-First Design**: Touch controls and responsive breakpoints

## Code Structure

### Python Version
- `Tetromino` class: Represents individual pieces with rotation logic
- `TetrisGame` class: Core game logic (movement, collision, scoring)
- `TetrisUI` class: Terminal rendering and display
- `main()`: Game loop and input handling

### Web Version
- Single HTML file with embedded CSS and JavaScript
- `Tetromino` class: Piece representation (same logic, different language!)
- Canvas rendering: Direct pixel manipulation for smooth graphics
- Event listeners: Keyboard and touch input handling
- Responsive design: Adapts to desktop and mobile screens

## Customization Ideas

Want to extend your learning? Try adding:

### For Both Versions
- [x] Ghost piece (preview where piece will land) - web version
- [x] Hold piece functionality - web version
- [ ] Different game modes (marathon, sprint, ultra)
- [ ] Custom color themes

### Python-Specific
- [ ] High score persistence (save to file with JSON)
- [ ] Terminal UI improvements (better borders, animations)
- [ ] Sound effects (using pygame mixer)

### Web-Specific
- [x] High score with localStorage
- [ ] Sound effects (using Web Audio API)
- [ ] Animations and particle effects
- [ ] Progressive Web App (PWA) for offline play
- [ ] Leaderboard with backend API
- [ ] Social sharing (share your score!)
- [ ] Dark/light theme toggle

## Troubleshooting

### Python Version
**Game not responding to input**: Make sure you're running on a Unix/Linux terminal that supports termios.

**Colors not showing**: Ensure your terminal supports ANSI color codes.

**Game too fast/slow**: You can adjust the `fall_speed` variable in the `main()` function.

### Web Version
**Touch controls not working**: Make sure you're tapping the buttons directly (not the spaces between).

**Game too small on phone**: Try rotating your device or zooming the page.

**Not loading**: Make sure JavaScript is enabled in your browser.

## License

This is a learning project - feel free to modify, extend, and share!

## Have Fun!

Enjoy learning Python through game development. Try reading through the code, understanding each function, and experimenting with modifications!

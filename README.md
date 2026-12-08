# 🧸 CHARMY — Interactive 3D Desktop Companion for Windows 11

**CHARMY** is a living, adorable 3D desktop companion application designed for Windows 11. Unlike standard software, CHARMY floats transparently over your desktop and active windows, tracking your cursor with expressive eyes and articulated movements, reacting to pets, virtual treats, and dances, and keeping you company with cozy desktop utilities.

---

## ✨ Features Breakdown

### 1. 3D Procedural Character
- **Soft Teddy Bear Appearance:** Compound 3D anatomical structure with curved geometry, velvet muzzle, stitched smile, embroidered nose, and rosy blush cheeks.
- **Fluffy Fur Shading:** Procedural canvas-generated PBR micro-fiber bump texture creates a soft, tactile teddy-bear finish with realistic lighting response.
- **Expressive Eyes:** High-gloss cornea with multi-layered kawaii highlights, dynamic eyelid movements for blinking, sleeping, and happy crescent smile eyes (`^ω^`).
- **Kinematic Articulations:** Movable head, snout, ears, shoulders, paws, and hips capable of standing, sitting, waving, bopping, and sleeping.

### 2. Desktop Integration & Display Modes
- **Compact Mode (Default):** Default displayed size reduced to approximately 160–190px in height, creating an adorable, unobtrusive companion window (~250×290px) on your desktop.
- **Hanging Mode:** Hangs Charmy directly from the top edge of your monitor screen, suspended by a cute pastel braided cord and golden clasp bead, with naturally dangling and swaying legs!
- **Size Presets:** Choose from **Small (Default, ~180px)**, **Medium (~240px)**, and **Large (~300px)** with live dynamic window resizing.
- **100% Transparent Background:** Frameless window floating seamlessly above active windows.
- **Position & Size Persistence:** Automatically remembers desktop position, display mode, and size preset.
- **Window Controls:** Integrated move handle, minimize, and close buttons.

### 3. Interactive Character System
- **Mouse Tracking:** Charmy smoothly turns their head and moves their pupils to follow your cursor wherever you go.
- **Single Click:** Charmy squeaks happily and looks directly at you.
- **Double Click:** Triggers a joyful dance with floating particles!
- **Petting:** Stroke Charmy to hear gentle purrs and watch happy hearts float up.
- **Treats & Snacks:** Feed Charmy cookies, honey jars, or strawberries with cute eating motions.
- **Right-Click Context Menu:** Fast access to Pet, Feed, Say Hello, Dance, Sit/Stand, Sleep/Wake, Daily Quotes, and Settings.

### 4. Customization & Personality
- **7 Fur Color Palettes:** Classic Teddy, Honey Bear, Vanilla Cream, Strawberry Milk, Lavender Dream, Matcha Cloud, and Mocha Choco.
- **3D Accessories:** Silk Bowtie, Golden King Crown, Daisy Flower Clip, Round Glasses, and Party Cone Hat.
- **Sliders:** Character scale (70% to 130%) and Animation speed (0.5x to 1.8x).
- **Emotions & Moods:** Happy, Curious, Excited, Sleepy, Playful, Shy, Surprised, and Calm.

### 5. Desktop Utilities & Audio
- **Digital Clock:** Cozy floating glassmorphism time & date pill.
- **Sticky Notepad:** Pastel reminder notepad with draggable heart pin.
- **Daily Motivational Quotes:** Cheerful positive affirmations to brighten your workday.
- **Synthesized Audio:** Built-in Web Audio sound effects (purrs, chimes, squeaks, and munching) with zero external file dependencies.

---

## 📂 Project Structure

```
charmyy/
├── electron/
│   ├── main.js             # Electron main process (transparent window, IPC, position persistence)
│   └── preload.js          # Secure context bridge between Electron and React
├── src/
│   ├── components/
│   │   ├── CharmyCanvas.jsx    # Three.js 3D viewport, lighting, and mouse drag/click handlers
│   │   ├── ControlPanel.jsx    # Slide-up pastel customization and settings drawer
│   │   ├── ContextMenu.jsx     # Right-click quick action popup menu
│   │   ├── DialogBubble.jsx    # Cute speech and motivational thought bubble
│   │   ├── FloatingToolbar.jsx # Bottom quick action pills (Pet, Feed, Dance, Sleep, Config)
│   │   └── MiniUtilities.jsx   # Digital Clock and Sticky Notes
│   ├── store/
│   │   └── useCharmyStore.js   # State management (emotions, actions, customization, settings)
│   ├── three/
│   │   ├── CharmyModel.js      # Procedural 3D Teddy Bear mesh, materials, and accessories
│   │   ├── CharmyAnimations.js # Kinematic animation loops (idle, breath, blink, wave, dance, sleep)
│   │   └── FurTexture.js       # Procedural micro-fiber canvas bump texture
│   ├── utils/
│   │   └── soundEffects.js     # Web Audio API sound generator (purrs, squeaks, chimes)
│   ├── App.jsx                 # Root UI coordinator
│   ├── index.css               # Pastel glassmorphic styling and keyframe animations
│   └── main.jsx                # React entry point
├── index.html                  # Transparent viewport HTML
├── package.json                # Project dependencies and launch scripts
└── vite.config.js              # Vite bundler configuration
```

---

## 🚀 How to Run CHARMY

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your Windows 11 PC.

### Step 1: Launch CHARMY on your Desktop
In your project directory, open your terminal (PowerShell or Command Prompt) and run:

```bash
npm start
```

*This immediately boots CHARMY in production desktop mode with full transparency and borderless floating controls!*

---

### Step 2: Running in Development Mode (Live Hot Reload)
If you are tweaking UI or adding new features and want instant live reload:

```bash
npm run dev
```

Or to test the web view in your browser:

```bash
npm run dev:web
```

---

## 🎮 How to Interact with Charmy

| Action | How to Trigger |
| :--- | :--- |
| **Move Charmy** | Click and drag the move icon at the top or drag on Charmy |
| **Look at You** | Left-click anywhere on Charmy |
| **Dance Party** | Double-click Charmy or click the 🎵 button on the bottom bar |
| **Pet & Cuddle** | Click the 💖 button on the bottom bar or right-click → Pet |
| **Give Treat** | Click the 🍪 button on the bottom bar or right-click → Give Treat |
| **Sleep / Wake** | Click the 🌙 / ☀️ button on the bottom bar |
| **Sit / Stand** | Right-click Charmy → Sit Down / Stand Up |
| **Customize & Mood**| Click the ⚙️ button on the bottom bar to open the Control Panel |
| **Quick Menu** | Right-click on Charmy anytime |
| **Switch Hanging / Compact** | Right-click Charmy → **Switch to Hanging / Compact** or in Control Panel (Style) |
| **Change Size** | Right-click Charmy → **Size: SMALL / MEDIUM / LARGE** or in Control Panel |
| **Pin / Unpin** | Right-click → Pin on Top or toggle in Control Panel |
| **Minimize / Close**| Use the `-` and `×` buttons on the top floating bar |

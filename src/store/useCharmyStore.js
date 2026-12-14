import { useState, useEffect } from 'react';

// Cute preset color palettes
export const FUR_PALETTES = {
  'classic-brown': { name: 'Classic / Signature', fur: '#b07946', belly: '#f3d9b1', snout: '#ebd0a5', innerEar: '#dfb592' },
  'warm-honey': { name: 'Honey Bear / Rose', fur: '#d99748', belly: '#fae3be', snout: '#f7dbaa', innerEar: '#f0c691' },
  'cream-vanilla': { name: 'Vanilla Cream', fur: '#f0e2cd', belly: '#fff7ed', snout: '#faefe0', innerEar: '#f5d6ce' },
  'baby-pink': { name: 'Strawberry Milk', fur: '#f7b7cb', belly: '#fff0f4', snout: '#fce2ea', innerEar: '#fca5ba' },
  'lavender-haze': { name: 'Lavender Dream', fur: '#c8b6e2', belly: '#f4f0fa', snout: '#eae2f7', innerEar: '#e0c7f5' },
  'minty-puff': { name: 'Matcha Cloud', fur: '#a8d5ba', belly: '#effbf3', snout: '#dff5e7', innerEar: '#c1e7ce' },
  'mocha-cocoa': { name: 'Mocha Choco', fur: '#7c5339', belly: '#e0c3a8', snout: '#d4b497', innerEar: '#a77a5b' },
};

export const ACCESSORIES = [
  { id: 'none', label: 'None', icon: '✨' },
  { id: 'bowtie', label: 'Silk Bowtie', icon: '🎀', color: '#ff6b8b' },
  { id: 'crown', label: 'Little Crown', icon: '👑', color: '#ffc83b' },
  { id: 'flower', label: 'Daisy Flower', icon: '🌸', color: '#ff8fb1' },
  { id: 'glasses', label: 'Round Glasses', icon: '👓', color: '#555555' },
  { id: 'scarf', label: 'Cozy Scarf', icon: '🧣', color: '#ff7675' },
  { id: 'party-hat', label: 'Party Cone', icon: '🎉', color: '#a29bfe' },
];

export const MOODS = [
  { id: 'happy', label: 'Happy', emoji: '😊', desc: 'Cute cheerful bounce & smiles' },
  { id: 'sleepy', label: 'Sleepy', emoji: '😴', desc: 'Gentle blinks & slow resting' },
  { id: 'excited', label: 'Excited', emoji: '🤩', desc: 'Small energetic movements' },
  { id: 'calm', label: 'Calm', emoji: '😌', desc: 'Original idle swinging' },
];
export const EMOTIONS = MOODS;

export const ACTIONS = [
  { id: 'pet', label: 'Pet Charmy', icon: '✋' },
  { id: 'treat', label: 'Give Treat', icon: '🍪' },
  { id: 'jump', label: 'Hop & Jump', icon: '🦘' },
  { id: 'dance', label: 'Dance Party', icon: '🎵' },
  { id: 'wave', label: 'Say Hello', icon: '👋' },
  { id: 'sit', label: 'Sit Down', icon: '🪑' },
  { id: 'stand', label: 'Stand Up', icon: '🧍' },
  { id: 'sleep', label: 'Go To Sleep', icon: '💤' },
  { id: 'wake', label: 'Wake Up', icon: '☀️' },
];

export const SIZE_PRESETS = {
  small: { id: 'small', label: 'Mini (3-4cm)', icon: '🌸', heightDesc: '~125px', scale: 0.60, windowW: 175, windowH: 210 },
  medium: { id: 'medium', label: 'Medium', icon: '🧸', heightDesc: '~180px', scale: 0.85, windowW: 240, windowH: 280 },
  large: { id: 'large', label: 'Large', icon: '🌟', heightDesc: '~250px', scale: 1.15, windowW: 320, windowH: 370 },
};

export const DISPLAY_MODES = {
  compact: { id: 'compact', label: 'Compact', icon: '🧸', desc: 'Normal desktop buddy' },
  hanging: { id: 'hanging', label: 'Hanging', icon: '🪢', desc: 'Dangles from screen top' },
};

export const CUTE_MESSAGES = {
  greeting: [
    "Hiii! You're back! 💗",
    "Hey there!",
    "Welcome back!",
    "Good to see you!",
  ],
  encouragement: [
    "You're doing great!",
    "Keep going, one step at a time!",
    "Believe in yourself!",
    "Every little progress counts!",
  ],
  breakReminder: [
    "Time for a little break!",
    "Don't forget to stretch!",
    "Take a moment to relax!",
    "Have some water!",
  ],
};

export const ALL_CUTE_MESSAGES = [
  ...CUTE_MESSAGES.greeting,
  ...CUTE_MESSAGES.encouragement,
  ...CUTE_MESSAGES.breakReminder,
];

// Anti-repetition queue: keeps track of recent messages
let recentMessageHistory = [];
let actionTimeout = null;

export function getRandomCuteMessage(category = null) {
  const isCategoryValid = typeof category === 'string' && Boolean(CUTE_MESSAGES[category]);
  const pool = isCategoryValid ? CUTE_MESSAGES[category] : ALL_CUTE_MESSAGES;
  let candidates = pool.filter((msg) => !recentMessageHistory.includes(msg));
  if (candidates.length === 0) {
    recentMessageHistory = recentMessageHistory.filter((msg) => !pool.includes(msg));
    candidates = pool.filter((msg) => !recentMessageHistory.includes(msg));
    if (candidates.length === 0) {
      candidates = pool;
    }
  }
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  recentMessageHistory.push(chosen);
  if (recentMessageHistory.length > 6) {
    recentMessageHistory.shift();
  }
  return chosen;
}

export const MOTIVATIONAL_QUOTES = ALL_CUTE_MESSAGES;

// Local state container
let listeners = [];
let state = {
  // Emotion & Animation State ('calm' | 'happy' | 'sleepy' | 'excited')
  emotion: 'calm',
  action: 'idle', // 'idle' | 'wave' | 'dance' | 'jump' | 'sleep' | 'pet' | 'eat' | 'sit' | 'stand'
  isSleeping: false,
  isSitting: false,
  
  // Dialog / Speech
  dialogText: "Hiii! You're back! 💗",
  dialogVisible: true,
  dialogTimeout: null,
  autoMessagesEnabled: true,

  // Stats / Tamagotchi
  happiness: 85,
  energy: 90,
  hunger: 40,
  affection: 70,

  // Customization
  paletteKey: 'classic-brown',
  accessory: 'bowtie',
  accessoryColor: '#ff6b8b',
  characterScale: 0.60,
  sizePreset: 'small', // 'small' | 'medium' | 'large'
  displayMode: 'compact', // 'compact' | 'hanging'
  animationSpeed: 1.0,

  // UI & Panels
  showControlPanel: false,
  activeTab: 'interact', // 'interact' | 'emotions' | 'customize' | 'utilities' | 'settings'
  alwaysOnTop: true,
  soundEnabled: true,
  
  // Desktop Utilities
  showClock: false,
  showNotes: false,
  userNotes: "To-Do:\n- Smile today!\n- Take regular breaks\n- Keep shining!",
  weatherCity: 'Tokyo',
  weatherTemp: '21°C',
  weatherDesc: 'Sunny & Pleasant',

  // Mouse tracking
  mousePos: { x: 0, y: 0 },
};

export function getCharmyState() {
  return state;
}

export function updateCharmyState(partial) {
  state = { ...state, ...partial };
  listeners.forEach((listener) => listener(state));
  
  // Auto persist key settings
  try {
    const toSave = {
      paletteKey: state.paletteKey,
      accessory: state.accessory,
      characterScale: state.characterScale,
      sizePreset: state.sizePreset,
      displayMode: state.displayMode,
      animationSpeed: state.animationSpeed,
      alwaysOnTop: state.alwaysOnTop,
      soundEnabled: state.soundEnabled,
      emotion: state.emotion,
      autoMessagesEnabled: state.autoMessagesEnabled,
      userNotes: state.userNotes,
    };
    localStorage.setItem('charmy_local_settings', JSON.stringify(toSave));
    if (window.charmyDesktop?.saveSettings) {
      window.charmyDesktop.saveSettings(toSave);
    }
  } catch (e) {
    // Ignore storage issues
  }
}

// React Hook for connecting components to the store
export function useCharmyStore() {
  const [localState, setLocalState] = useState(state);

  useEffect(() => {
    listeners.push(setLocalState);
    return () => {
      listeners = listeners.filter((l) => l !== setLocalState);
    };
  }, []);

  return {
    ...localState,
    setEmotion: (emotion) => updateCharmyState({ emotion }),
    setAction: (action) => updateCharmyState({ action }),
    setDialog: (text, duration = 4000) => {
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      const timeout = setTimeout(() => {
        updateCharmyState({ dialogVisible: false });
      }, duration);
      updateCharmyState({ dialogText: text, dialogVisible: true, dialogTimeout: timeout });
    },
    hideDialog: () => {
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      updateCharmyState({ dialogVisible: false });
    },
    setPaletteKey: (paletteKey) => updateCharmyState({ paletteKey }),
    setAccessory: (accessory) => updateCharmyState({ accessory }),
    setScale: (characterScale) => updateCharmyState({ characterScale }),
    setSizePreset: (preset) => {
      const p = SIZE_PRESETS[preset] || SIZE_PRESETS.small;
      updateCharmyState({ sizePreset: preset, characterScale: p.scale });
      if (window.charmyDesktop?.setSize) {
        window.charmyDesktop.setSize(p.windowW, p.windowH);
      }
    },
    setDisplayMode: (mode) => {
      updateCharmyState({ displayMode: mode });
      if (mode === 'hanging') {
        if (window.charmyDesktop?.snapTop) {
          window.charmyDesktop.snapTop();
        }
        const msgs = [
          "Look! I'm hanging from your screen! 🪢",
          "Dangling cute and cozy up here! ✨",
          "Wheeee! Like a tiny mascot! 🎀"
        ];
        const m = msgs[Math.floor(Math.random() * msgs.length)];
        updateCharmyState({ dialogText: m, dialogVisible: true });
        setTimeout(() => updateCharmyState({ dialogVisible: false }), 3500);
      } else {
        updateCharmyState({ dialogText: "Back to desktop mode! 🌸", dialogVisible: true });
        setTimeout(() => updateCharmyState({ dialogVisible: false }), 3000);
      }
    },
    setSpeed: (animationSpeed) => updateCharmyState({ animationSpeed }),
    toggleControlPanel: () => updateCharmyState({ showControlPanel: !state.showControlPanel }),
    setShowControlPanel: (show) => updateCharmyState({ showControlPanel: show }),
    setActiveTab: (tab) => updateCharmyState({ activeTab: tab }),
    setAlwaysOnTop: (alwaysOnTop) => updateCharmyState({ alwaysOnTop }),
    setSoundEnabled: (soundEnabled) => updateCharmyState({ soundEnabled }),
    setShowClock: (showClock) => updateCharmyState({ showClock }),
    setShowNotes: (showNotes) => updateCharmyState({ showNotes }),
    setUserNotes: (userNotes) => updateCharmyState({ userNotes }),
    setMood: (mood) => {
      const msgs = {
        happy: "Feeling cheerful and happy! 😊💖",
        sleepy: "Yaaawn... feeling sleepy and cozy... 😴💤",
        excited: "Woohoo! So excited and playful! 🤩⭐",
        calm: "Feeling calm, peaceful and relaxed... 😌✨",
      };
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      const timeout = setTimeout(() => updateCharmyState({ dialogVisible: false }), 2800);
      updateCharmyState({
        emotion: mood,
        dialogText: msgs[mood] || `Mood: ${mood}`,
        dialogVisible: true,
        dialogTimeout: timeout,
      });
    },
    cycleMood: () => {
      const moodOrder = ['calm', 'happy', 'sleepy', 'excited'];
      const current = state.emotion || 'calm';
      const idx = moodOrder.indexOf(current);
      const nextMood = moodOrder[(idx + 1) % moodOrder.length];
      const msgs = {
        happy: "Feeling cheerful and happy! 😊💖",
        sleepy: "Yaaawn... feeling sleepy and cozy... 😴💤",
        excited: "Woohoo! So excited and playful! 🤩⭐",
        calm: "Feeling calm, peaceful and relaxed... 😌✨",
      };
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      const timeout = setTimeout(() => updateCharmyState({ dialogVisible: false }), 2800);
      updateCharmyState({
        emotion: nextMood,
        dialogText: msgs[nextMood] || `Mood: ${nextMood}`,
        dialogVisible: true,
        dialogTimeout: timeout,
      });
    },
    setEmotion: (emotion) => updateCharmyState({ emotion }),
    setSleeping: (isSleeping) => {
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      const msg = isSleeping ? "Zzz... Sweet dreams... 💤" : "Good morning! ☀️✨";
      const timeout = setTimeout(() => {
        updateCharmyState({ dialogVisible: false });
      }, 3000);
      updateCharmyState({ 
        isSleeping, 
        action: isSleeping ? 'sleep' : 'idle',
        dialogText: msg,
        dialogVisible: true,
        dialogTimeout: timeout,
      });
    },
    setSitting: (isSitting) => updateCharmyState({
      isSitting,
      action: isSitting ? 'sit' : 'stand'
    }),
    wave: (showDefaultMessage = false) => {
      if (state.isSleeping) return;
      if (actionTimeout) clearTimeout(actionTimeout);
      actionTimeout = setTimeout(() => {
        updateCharmyState({ action: 'idle' });
      }, 2400);
      updateCharmyState({ action: 'wave' });

      if (showDefaultMessage) {
        if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
        const msg = "Hello there, friend! 🧸👋";
        const timeout = setTimeout(() => {
          updateCharmyState({ dialogVisible: false });
        }, 3000);
        updateCharmyState({ dialogText: msg, dialogVisible: true, dialogTimeout: timeout });
      }
    },
    dance: () => {
      if (state.isSleeping) return;
      if (actionTimeout) clearTimeout(actionTimeout);
      actionTimeout = setTimeout(() => {
        updateCharmyState({ action: 'idle' });
      }, 4000);
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      const msg = "Dance with me! 🎶✨";
      const timeout = setTimeout(() => {
        updateCharmyState({ dialogVisible: false });
      }, 4000);
      updateCharmyState({
        action: 'dance',
        happiness: Math.min(100, state.happiness + 12),
        dialogText: msg,
        dialogVisible: true,
        dialogTimeout: timeout,
      });
    },
    jump: () => {
      if (state.isSleeping) return;
      if (actionTimeout) clearTimeout(actionTimeout);
      actionTimeout = setTimeout(() => {
        updateCharmyState({ action: 'idle' });
      }, 1400);
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      const msg = "Boing! Look at me jump! 🧸⭐";
      const timeout = setTimeout(() => {
        updateCharmyState({ dialogVisible: false });
      }, 2400);
      updateCharmyState({
        action: 'jump',
        happiness: Math.min(100, state.happiness + 10),
        dialogText: msg,
        dialogVisible: true,
        dialogTimeout: timeout,
      });
    },
    petCharmy: () => {
      const teddyTexts = [
        "Hehe that tickles! 🥰",
        "Mmm... I love head pats! 💖",
        "You're the sweetest! ✨",
        "*Purrs happily* 🧸"
      ];
      const randomText = teddyTexts[Math.floor(Math.random() * teddyTexts.length)];
      if (actionTimeout) clearTimeout(actionTimeout);
      actionTimeout = setTimeout(() => {
        updateCharmyState({ action: 'idle' });
      }, 2500);
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      const timeout = setTimeout(() => updateCharmyState({ dialogVisible: false }), 3500);
      updateCharmyState({
        action: 'pet',
        emotion: 'happy',
        happiness: Math.min(100, state.happiness + 8),
        affection: Math.min(100, state.affection + 5),
        dialogText: randomText,
        dialogVisible: true,
        dialogTimeout: timeout,
      });
    },
    giveTreat: () => {
      const teddyTreats = ["Yummy honey jar! 🍯", "Crunchy cookie! 🍪", "Sweet strawberry! 🍓", "Warm pancake! 🥞"];
      const randomTreat = teddyTreats[Math.floor(Math.random() * teddyTreats.length)];
      if (actionTimeout) clearTimeout(actionTimeout);
      actionTimeout = setTimeout(() => {
        updateCharmyState({ action: 'idle' });
      }, 3000);
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      const timeout = setTimeout(() => updateCharmyState({ dialogVisible: false }), 4000);
      updateCharmyState({
        action: 'eat',
        emotion: 'excited',
        hunger: Math.max(0, state.hunger - 25),
        happiness: Math.min(100, state.happiness + 15),
        dialogText: randomTreat,
        dialogVisible: true,
        dialogTimeout: timeout,
      });
    },
    setAutoMessagesEnabled: (autoMessagesEnabled) => updateCharmyState({ autoMessagesEnabled }),
    toggleAutoMessages: () => updateCharmyState({ autoMessagesEnabled: !state.autoMessagesEnabled }),
    triggerFriendlyMessage: (category = null) => {
      const msg = getRandomCuteMessage(category);
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      const timeout = setTimeout(() => {
        updateCharmyState({ dialogVisible: false });
      }, 4500); // Automatically hides after 4.5 seconds
      updateCharmyState({
        dialogText: msg,
        dialogVisible: true,
        dialogTimeout: timeout,
      });
      return msg;
    },
    triggerRandomQuote: () => {
      const msg = getRandomCuteMessage();
      if (state.dialogTimeout) clearTimeout(state.dialogTimeout);
      const timeout = setTimeout(() => updateCharmyState({ dialogVisible: false }), 4500);
      updateCharmyState({ dialogText: msg, dialogVisible: true, dialogTimeout: timeout });
    },
  };
}

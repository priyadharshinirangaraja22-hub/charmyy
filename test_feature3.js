// Test script to verify Feature 3 (Cute Messages) implementation
import { 
  CUTE_MESSAGES, 
  ALL_CUTE_MESSAGES, 
  getRandomCuteMessage,
  MOODS,
  ACTIONS,
  SIZE_PRESETS
} from './src/store/useCharmyStore.js';

console.log('=== FEATURE 3 VERIFICATION TEST ===\n');

// 1. Verify Message Categories and Count
console.log('1. Checking Message Categories:');
const expectedGreeting = [
  "Hiii! You're back! 💗",
  "Hey there!",
  "Welcome back!",
  "Good to see you!",
];
const expectedEncouragement = [
  "You're doing great!",
  "Keep going, one step at a time!",
  "Believe in yourself!",
  "Every little progress counts!",
];
const expectedBreakReminder = [
  "Time for a little break!",
  "Don't forget to stretch!",
  "Take a moment to relax!",
  "Have some water!",
];

let allPassed = true;

function checkArray(name, actual, expected) {
  if (!actual || actual.length !== expected.length) {
    console.error(`❌ ${name} length mismatch: got ${actual?.length}, expected ${expected.length}`);
    allPassed = false;
    return;
  }
  for (const exp of expected) {
    if (!actual.includes(exp)) {
      console.error(`❌ ${name} missing expected string: "${exp}"`);
      allPassed = false;
      return;
    }
  }
  console.log(`✅ ${name} matches all ${expected.length} exact messages`);
}

checkArray('GREETING', CUTE_MESSAGES.greeting, expectedGreeting);
checkArray('ENCOURAGEMENT', CUTE_MESSAGES.encouragement, expectedEncouragement);
checkArray('BREAK REMINDERS', CUTE_MESSAGES.breakReminder, expectedBreakReminder);

if (ALL_CUTE_MESSAGES.length === 12) {
  console.log('✅ ALL_CUTE_MESSAGES has total 12 messages');
} else {
  console.error(`❌ ALL_CUTE_MESSAGES count: ${ALL_CUTE_MESSAGES.length}`);
  allPassed = false;
}

// 2. Anti-Repetition Test
console.log('\n2. Testing Anti-Repetition Queue:');
const sequence = [];
let repetitionDetected = false;
for (let i = 0; i < 40; i++) {
  const msg = getRandomCuteMessage();
  // Check if msg appeared in the last 6 messages
  const recent = sequence.slice(-6);
  if (recent.includes(msg)) {
    console.error(`❌ Repetition found at step ${i}: "${msg}" appeared within last 6:`, recent);
    repetitionDetected = true;
    allPassed = false;
    break;
  }
  sequence.push(msg);
}

if (!repetitionDetected) {
  console.log('✅ 40 consecutive selections verified: 0 repetitions within the anti-repetition window!');
}

// 3. Category-specific selection
console.log('\n3. Testing Category-Specific Selections:');
for (let cat of ['greeting', 'encouragement', 'breakReminder']) {
  const chosen = getRandomCuteMessage(cat);
  if (CUTE_MESSAGES[cat].includes(chosen)) {
    console.log(`✅ Category "${cat}" selection valid: "${chosen}"`);
  } else {
    console.error(`❌ Category "${cat}" selection invalid: "${chosen}"`);
    allPassed = false;
  }
}

// 4. Feature 1 & 2 Preservation
console.log('\n4. Verifying Feature 1 & 2 Preserved:');
const moodIds = MOODS.map(m => m.id);
const expectedMoods = ['happy', 'sleepy', 'excited', 'calm'];
const moodsOk = expectedMoods.every(id => moodIds.includes(id));
if (moodsOk) {
  console.log('✅ All 4 moods (Happy, Sleepy, Excited, Calm) intact:', moodIds);
} else {
  console.error('❌ Moods mismatch:', moodIds);
  allPassed = false;
}

const actionIds = ACTIONS.map(a => a.id);
const expectedActions = ['pet', 'treat', 'jump', 'dance', 'wave', 'sleep', 'wake'];
const actionsOk = expectedActions.every(id => actionIds.includes(id));
if (actionsOk) {
  console.log('✅ Feature 1 actions intact:', expectedActions.join(', '));
} else {
  console.error('❌ Actions mismatch:', actionIds);
  allPassed = false;
}

if (SIZE_PRESETS.small && SIZE_PRESETS.small.scale === 0.60 && SIZE_PRESETS.small.windowW === 175) {
  console.log('✅ Mini size preset (3-4cm / 175x210) intact');
} else {
  console.error('❌ Size preset altered:', SIZE_PRESETS.small);
  allPassed = false;
}

console.log('\n==================================');
if (allPassed) {
  console.log('🎉 ALL FEATURE 3 TESTS PASSED PERFECTLY!');
} else {
  console.error('❌ SOME TESTS FAILED');
  process.exit(1);
}

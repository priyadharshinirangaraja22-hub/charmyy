import React, { useState, useEffect } from 'react';
import { CharmyCanvas } from './components/CharmyCanvas';
import { DialogBubble } from './components/DialogBubble';
import { FloatingToolbar } from './components/FloatingToolbar';
import { ControlPanel } from './components/ControlPanel';
import { ContextMenu } from './components/ContextMenu';
import { MiniUtilities } from './components/MiniUtilities';
import { useCharmyStore, updateCharmyState, getCharmyState } from './store/useCharmyStore';

export default function App() {
  const store = useCharmyStore();
  const [contextMenuPos, setContextMenuPos] = useState(null);

  // Load saved settings on startup
  useEffect(() => {
    async function initSettings() {
      try {
        let saved = null;
        if (window.charmyDesktop?.loadSettings) {
          saved = await window.charmyDesktop.loadSettings();
        } else {
          const raw = localStorage.getItem('charmy_local_settings');
          if (raw) saved = JSON.parse(raw);
        }

        if (saved) {
          const sizePreset = saved.sizePreset || 'small';
          let scale = saved.characterScale;
          if (sizePreset === 'small' && (!scale || scale > 0.70)) {
            scale = 0.60;
          } else if (!scale) {
            scale = 0.60;
          }

          updateCharmyState({
            paletteKey: saved.paletteKey || 'classic-brown',
            accessory: saved.accessory || 'bowtie',
            sizePreset,
            displayMode: saved.displayMode || 'compact',
            characterScale: scale,
            emotion: saved.emotion || 'calm',
            animationSpeed: saved.animationSpeed ?? 1.0,
            alwaysOnTop: saved.alwaysOnTop ?? true,
            soundEnabled: saved.soundEnabled ?? true,
            autoMessagesEnabled: saved.autoMessagesEnabled ?? true,
            userNotes: saved.userNotes || store.userNotes,
          });
        }
      } catch (err) {
        console.error('Error loading settings:', err);
      }
    }
    initSettings();

    // Auto-hide the initial greeting on startup after 4.5 seconds
    const initTimer = setTimeout(() => {
      updateCharmyState({ dialogVisible: false });
    }, 4500);
    return () => clearTimeout(initTimer);
  }, []);

  // Occasional cute messages scheduler (Feature 3)
  useEffect(() => {
    if (!store.autoMessagesEnabled) return;

    let timerId = null;
    const scheduleNextMessage = () => {
      // Occasional interval between 60 to 90 seconds
      const delay = (60 + Math.random() * 30) * 1000;
      timerId = setTimeout(() => {
        const state = getCharmyState();
        if (state.autoMessagesEnabled && !state.isSleeping && state.action === 'idle') {
          store.triggerFriendlyMessage();
        }
        scheduleNextMessage();
      }, delay);
    };

    scheduleNextMessage();
    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, [store.autoMessagesEnabled]);

  return (
    <div className="charmy-app-root">
      {/* 3D Interactive Canvas */}
      <CharmyCanvas onOpenMenu={(pos) => setContextMenuPos(pos)} />

      {/* Floating Dialog / Speech Bubble */}
      <DialogBubble />

      {/* Optional Desktop Utilities (Clock, Sticky Notes) */}
      <MiniUtilities />

      {/* Quick Action Floating Bar & Window Controls */}
      <FloatingToolbar />

      {/* Control Panel Drawer */}
      <ControlPanel />

      {/* Right-Click Context Menu */}
      <ContextMenu position={contextMenuPos} onClose={() => setContextMenuPos(null)} />
    </div>
  );
}

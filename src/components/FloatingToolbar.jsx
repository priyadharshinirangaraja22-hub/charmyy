import React from 'react';
import { useCharmyStore } from '../store/useCharmyStore';
import { Heart, Cookie, Music, Moon, Sun, Settings, Move, Minus, X } from 'lucide-react';

export function FloatingToolbar() {
  const store = useCharmyStore();

  return (
    <div className="floating-toolbar-wrapper">
      {/* Top window controls */}
      <div className="top-window-bar">
        <div className="drag-indicator" title="Drag to move Charmy">
          <Move size={10} />
        </div>
        <div className="top-actions">
          <button
            className="window-icon-btn"
            title="Minimize"
            onClick={() => window.charmyDesktop?.minimize && window.charmyDesktop.minimize()}
          >
            <Minus size={10} />
          </button>
          <button
            className="window-icon-btn close"
            title="Close"
            onClick={() => window.charmyDesktop?.close && window.charmyDesktop.close()}
          >
            <X size={10} />
          </button>
        </div>
      </div>

      {/* Bottom quick action bar */}
      <div className="bottom-quick-bar">
        <button
          className="quick-btn"
          title="Pet Charmy"
          onClick={store.petCharmy}
        >
          <Heart size={12} className="text-pink" />
        </button>

        <button
          className="quick-btn"
          title="Give Snack"
          onClick={store.giveTreat}
        >
          <Cookie size={12} className="text-orange" />
        </button>

        <button
          className="quick-btn"
          title="Dance"
          onClick={store.dance}
        >
          <Music size={12} className="text-purple" />
        </button>

        <button
          className="quick-btn"
          title={store.isSleeping ? 'Wake' : 'Sleep'}
          onClick={() => store.setSleeping(!store.isSleeping)}
        >
          {store.isSleeping ? <Sun size={12} className="text-yellow" /> : <Moon size={12} className="text-blue" />}
        </button>

        <button
          className="quick-btn"
          title={`Mood: ${(store.emotion || 'calm').toUpperCase()} (Click to change)`}
          onClick={store.cycleMood}
        >
          <span style={{ fontSize: '11px', lineHeight: 1 }}>
            {store.emotion === 'happy' ? '😊' : store.emotion === 'sleepy' ? '😴' : store.emotion === 'excited' ? '🤩' : '😌'}
          </span>
        </button>

        <div className="quick-bar-sep" />

        <button
          className="quick-btn active-hub"
          title="Settings & Customization"
          onClick={store.toggleControlPanel}
        >
          <Settings size={12} />
        </button>
      </div>
    </div>
  );
}

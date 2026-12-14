import React from 'react';
import { 
  useCharmyStore, 
  FUR_PALETTES, 
  ACCESSORIES, 
  MOODS, 
  EMOTIONS, 
  SIZE_PRESETS, 
  DISPLAY_MODES 
} from '../store/useCharmyStore';
import { 
  Heart, Cookie, Music, Hand, Moon, Sun, Armchair, 
  Smile, Palette, Sliders, Clock, CloudSun, StickyNote, 
  X, Volume2, VolumeX, Pin, RotateCcw, Sparkles, Anchor, Maximize2,
  MessageCircle 
} from 'lucide-react';

export function ControlPanel() {
  const store = useCharmyStore();

  if (!store.showControlPanel) return null;

  return (
    <div className="control-panel-overlay" onClick={() => store.setShowControlPanel(false)}>
      <div className="control-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="panel-header">
          <div className="panel-title-group">
            <span className="panel-badge">🧸 CHARMY</span>
            <span className="panel-subtitle">Companion Hub</span>
          </div>
          <button className="panel-close-btn" onClick={() => store.setShowControlPanel(false)}>
            <X size={16} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="panel-tabs">
          <button
            className={`panel-tab ${store.activeTab === 'interact' ? 'active' : ''}`}
            onClick={() => store.setActiveTab('interact')}
          >
            <Heart size={14} /> Actions
          </button>
          <button
            className={`panel-tab ${store.activeTab === 'emotions' ? 'active' : ''}`}
            onClick={() => store.setActiveTab('emotions')}
          >
            <Smile size={14} /> Mood
          </button>
          <button
            className={`panel-tab ${store.activeTab === 'customize' ? 'active' : ''}`}
            onClick={() => store.setActiveTab('customize')}
          >
            <Palette size={14} /> Style
          </button>
          <button
            className={`panel-tab ${store.activeTab === 'utilities' ? 'active' : ''}`}
            onClick={() => store.setActiveTab('utilities')}
          >
            <Sparkles size={14} /> Extras
          </button>
          <button
            className={`panel-tab ${store.activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => store.setActiveTab('settings')}
          >
            <Sliders size={14} /> Config
          </button>
        </div>

        {/* Tab Content */}
        <div className="panel-content">
          {/* TAB 1: ACTIONS & INTERACTIONS */}
          {store.activeTab === 'interact' && (
            <div className="tab-grid">
              <button className="action-card action-pet" onClick={store.petCharmy}>
                <span className="action-emoji">✋</span>
                <span className="action-title">Pet Charmy</span>
                <span className="action-sub">Cuddles & purrs</span>
              </button>

              <button className="action-card action-treat" onClick={store.giveTreat}>
                <span className="action-emoji">🍪</span>
                <span className="action-title">Give Snack</span>
                <span className="action-sub">Honey & sweets</span>
              </button>

              <button className="action-card action-dance" onClick={store.dance}>
                <span className="action-emoji">🎵</span>
                <span className="action-title">Dance</span>
                <span className="action-sub">Bop to the beat</span>
              </button>

              <button className="action-card action-wave" onClick={store.wave}>
                <span className="action-emoji">👋</span>
                <span className="action-title">Wave Paw</span>
                <span className="action-sub">Warm bear wave</span>
              </button>

              <button className="action-card action-jump" onClick={store.jump}>
                <span className="action-emoji">🦘</span>
                <span className="action-title">Jump</span>
                <span className="action-sub">Happy little jump</span>
              </button>

              <button
                className="action-card"
                onClick={() => store.setSitting(!store.isSitting)}
              >
                <span className="action-emoji">🪑</span>
                <span className="action-title">{store.isSitting ? 'Stand Up' : 'Sit Down'}</span>
                <span className="action-sub">{store.isSitting ? 'On two feet' : 'Relax on floor'}</span>
              </button>

              <button
                className="action-card"
                onClick={() => store.setSleeping(!store.isSleeping)}
              >
                <span className="action-emoji">{store.isSleeping ? '☀️' : '💤'}</span>
                <span className="action-title">{store.isSleeping ? 'Wake Up' : 'Sleep'}</span>
                <span className="action-sub">{store.isSleeping ? 'Good morning!' : 'Sweet dreams'}</span>
              </button>
            </div>
          )}

          {/* TAB 2: MOOD SELECTION */}
          {store.activeTab === 'emotions' && (
            <div className="emotions-grid">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  className={`emotion-btn ${store.emotion === m.id ? 'active' : ''}`}
                  onClick={() => store.setMood(m.id)}
                >
                  <span className="emotion-emoji">{m.emoji}</span>
                  <span className="emotion-name">{m.label}</span>
                  <span className="emotion-desc" style={{ fontSize: '9px', opacity: 0.75 }}>{m.desc}</span>
                </button>
              ))}
            </div>
          )}

          {/* TAB 3: CUSTOMIZATION */}
          {store.activeTab === 'customize' && (
            <div className="custom-section">
              {/* Display Mode */}
              <label className="section-label">Display Mode</label>
              <div className="mode-toggle-grid">
                {Object.entries(DISPLAY_MODES).map(([key, mode]) => (
                  <button
                    key={key}
                    className={`mode-btn ${store.displayMode === key ? 'active' : ''}`}
                    onClick={() => store.setDisplayMode(key)}
                  >
                    <span className="mode-icon">{mode.icon}</span>
                    <span className="mode-label">{mode.label}</span>
                    <span className="mode-sub">{mode.desc}</span>
                  </button>
                ))}
              </div>

              {/* Size Customization */}
              <label className="section-label" style={{ marginTop: '14px' }}>Companion Size</label>
              <div className="size-preset-grid">
                {Object.entries(SIZE_PRESETS).map(([key, size]) => (
                  <button
                    key={key}
                    className={`size-preset-btn ${store.sizePreset === key ? 'active' : ''}`}
                    onClick={() => store.setSizePreset(key)}
                  >
                    <span className="size-icon">{size.icon}</span>
                    <span className="size-name">{size.label}</span>
                    <span className="size-dim">{size.heightDesc}</span>
                  </button>
                ))}
              </div>

              <label className="section-label" style={{ marginTop: '14px' }}>
                Fur Coat Palette
              </label>
              <div className="palette-grid">
                {Object.entries(FUR_PALETTES).map(([key, pal]) => (
                  <button
                    key={key}
                    className={`palette-card ${store.paletteKey === key ? 'active' : ''}`}
                    onClick={() => store.setPaletteKey(key)}
                  >
                    <div className="palette-swatch" style={{ backgroundColor: pal.fur }}>
                      <div className="swatch-inner" style={{ backgroundColor: pal.belly }} />
                    </div>
                    <span className="palette-name">{pal.name}</span>
                  </button>
                ))}
              </div>

              <label className="section-label" style={{ marginTop: '14px' }}>Accessories</label>
              <div className="accessory-grid">
                {ACCESSORIES.map((acc) => (
                  <button
                    key={acc.id}
                    className={`accessory-btn ${store.accessory === acc.id ? 'active' : ''}`}
                    onClick={() => store.setAccessory(acc.id)}
                  >
                    <span className="acc-icon">{acc.icon}</span>
                    <span className="acc-label">{acc.label}</span>
                  </button>
                ))}
              </div>

              <div className="slider-group" style={{ marginTop: '14px' }}>
                <div className="slider-header">
                  <span>Fine-Tune Scale</span>
                  <span>{Math.round(store.characterScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.65"
                  max="1.35"
                  step="0.05"
                  value={store.characterScale}
                  onChange={(e) => store.setScale(parseFloat(e.target.value))}
                />
              </div>

              <div className="slider-group">
                <div className="slider-header">
                  <span>Animation Tempo</span>
                  <span>{store.animationSpeed.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.8"
                  step="0.1"
                  value={store.animationSpeed}
                  onChange={(e) => store.setSpeed(parseFloat(e.target.value))}
                />
              </div>
            </div>
          )}

          {/* TAB 4: DESKTOP UTILITIES */}
          {store.activeTab === 'utilities' && (
            <div className="utilities-section">
              <div className="util-card">
                <div className="util-info">
                  <Clock size={18} className="text-blue" />
                  <div>
                    <div className="util-title">Digital Clock</div>
                    <div className="util-desc">Cozy time overlay above Charmy</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  className="cute-switch"
                  checked={store.showClock}
                  onChange={(e) => store.setShowClock(e.target.checked)}
                />
              </div>

              <div className="util-card">
                <div className="util-info">
                  <StickyNote size={18} className="text-yellow" />
                  <div>
                    <div className="util-title">Desktop Notepad</div>
                    <div className="util-desc">Cute reminder note pad</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  className="cute-switch"
                  checked={store.showNotes}
                  onChange={(e) => store.setShowNotes(e.target.checked)}
                />
              </div>

              <div className="quote-generator">
                <button className="cute-pill-btn" onClick={store.triggerRandomQuote}>
                  <Sparkles size={14} /> Spark of Inspiration
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: SETTINGS */}
          {store.activeTab === 'settings' && (
            <div className="settings-section">
              <div className="util-card">
                <div className="util-info">
                  <Pin size={18} />
                  <div>
                    <div className="util-title">Stay Always on Top</div>
                    <div className="util-desc">Float above all open Windows</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  className="cute-switch"
                  checked={store.alwaysOnTop}
                  onChange={() => {
                    const next = !store.alwaysOnTop;
                    store.setAlwaysOnTop(next);
                    if (window.charmyDesktop?.toggleAlwaysOnTop) {
                      window.charmyDesktop.toggleAlwaysOnTop();
                    }
                  }}
                />
              </div>

              <div className="util-card">
                <div className="util-info">
                  {store.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                  <div>
                    <div className="util-title">Sound Effects</div>
                    <div className="util-desc">Play soft cute chimes & squeaks</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  className="cute-switch"
                  checked={store.soundEnabled}
                  onChange={(e) => store.setSoundEnabled(e.target.checked)}
                />
              </div>

              <div className="util-card">
                <div className="util-info">
                  <MessageCircle size={18} className="text-pink" />
                  <div>
                    <div className="util-title">Automatic Messages</div>
                    <div className="util-desc">Occasional greetings, encouragement & tips</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  className="cute-switch"
                  checked={store.autoMessagesEnabled}
                  onChange={(e) => store.setAutoMessagesEnabled(e.target.checked)}
                />
              </div>

              <button
                className="reset-btn"
                onClick={() => {
                  if (window.charmyDesktop?.setPosition) {
                    window.charmyDesktop.setPosition(100, 100);
                  }
                }}
              >
                <RotateCcw size={14} /> Reset Desktop Position
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

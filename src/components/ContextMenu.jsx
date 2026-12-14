import React, { useEffect } from 'react';
import { useCharmyStore } from '../store/useCharmyStore';
import { 
  Heart, Cookie, Music, Hand, Moon, Sun, 
  Sparkles, Settings, Pin, Minus, X, Armchair,
  Anchor, Maximize2, MessageCircle, Smile
} from 'lucide-react';

export function ContextMenu({ position, onClose }) {
  const store = useCharmyStore();

  useEffect(() => {
    const handleClickOutside = () => onClose();
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, [onClose]);

  if (!position) return null;

  const winW = typeof window !== 'undefined' ? window.innerWidth : 175;
  const winH = typeof window !== 'undefined' ? window.innerHeight : 210;
  const menuLeft = Math.max(6, Math.min(position.x - 20, winW - 162));
  const menuTop = Math.max(6, Math.min(position.y - 20, winH - 195));

  return (
    <div
      className="context-menu"
      style={{ left: menuLeft, top: menuTop }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="context-menu-title">CHARMY 🧸</div>

      <button className="context-item" onClick={() => { store.petCharmy(); onClose(); }}>
        <Heart size={14} className="text-pink" /> Pet Charmy
      </button>

      <button className="context-item" onClick={() => { store.giveTreat(); onClose(); }}>
        <Cookie size={14} className="text-orange" /> Give Treat
      </button>

      <button className="context-item" onClick={() => { store.jump(); onClose(); }}>
        <Sparkles size={14} className="text-purple" /> Hop & Jump
      </button>

      <button className="context-item" onClick={() => { 
        store.wave();
        onClose(); 
      }}>
        <Hand size={14} className="text-yellow" /> Wave Paw
      </button>

      <button className="context-item" onClick={() => {
        store.dance();
        onClose();
      }}>
        <Music size={14} className="text-purple" /> Dance
      </button>

      <button className="context-item" onClick={() => {
        store.cycleMood();
        onClose();
      }}>
        <Smile size={14} className="text-yellow" /> Mood: {(store.emotion || 'calm').toUpperCase()}
      </button>

      <button className="context-item" onClick={() => {
        store.setSitting(!store.isSitting);
        onClose();
      }}>
        <Armchair size={14} /> {store.isSitting ? 'Stand Up' : 'Sit Down'}
      </button>

      <button className="context-item" onClick={() => {
        store.setSleeping(!store.isSleeping);
        onClose();
      }}>
        {store.isSleeping ? <Sun size={14} className="text-yellow" /> : <Moon size={14} className="text-blue" />}
        {store.isSleeping ? 'Wake Up' : 'Go to Sleep'}
      </button>

      <button className="context-item" onClick={() => { store.triggerFriendlyMessage(); onClose(); }}>
        <Sparkles size={14} className="text-pink" /> Cute Message ✨
      </button>

      <button className="context-item" onClick={() => {
        store.setAutoMessagesEnabled(!store.autoMessagesEnabled);
        onClose();
      }}>
        <MessageCircle size={14} className="text-pink" /> Auto Messages: {store.autoMessagesEnabled ? 'ON' : 'OFF'}
      </button>

      <button className="context-item" onClick={() => {
        const nextMode = store.displayMode === 'hanging' ? 'compact' : 'hanging';
        store.setDisplayMode(nextMode);
        onClose();
      }}>
        <Anchor size={14} className="text-purple" /> {store.displayMode === 'hanging' ? 'Switch to Compact' : 'Switch to Hanging'}
      </button>

      <button className="context-item" onClick={() => {
        const nextSize = store.sizePreset === 'small' ? 'medium' : store.sizePreset === 'medium' ? 'large' : 'small';
        store.setSizePreset(nextSize);
        onClose();
      }}>
        <Maximize2 size={14} className="text-blue" /> Size: {store.sizePreset.toUpperCase()}
      </button>

      <div className="context-divider" />

      <button className="context-item" onClick={() => { store.toggleControlPanel(); onClose(); }}>
        <Settings size={14} /> Control Panel
      </button>

      <button className="context-item" onClick={() => {
        const next = !store.alwaysOnTop;
        store.setAlwaysOnTop(next);
        if (window.charmyDesktop?.toggleAlwaysOnTop) {
          window.charmyDesktop.toggleAlwaysOnTop();
        }
        onClose();
      }}>
        <Pin size={14} /> {store.alwaysOnTop ? 'Unpin (Desktop)' : 'Pin on Top'}
      </button>

      <div className="context-divider" />

      <button className="context-item" onClick={() => {
        if (window.charmyDesktop?.minimize) {
          window.charmyDesktop.minimize();
        }
        onClose();
      }}>
        <Minus size={14} /> Minimize
      </button>

      <button className="context-item context-danger" onClick={() => {
        if (window.charmyDesktop?.close) {
          window.charmyDesktop.close();
        }
        onClose();
      }}>
        <X size={14} /> Close
      </button>
    </div>
  );
}

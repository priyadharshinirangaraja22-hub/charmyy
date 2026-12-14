import React, { useState, useEffect } from 'react';
import { useCharmyStore } from '../store/useCharmyStore';
import { Clock, StickyNote, X, Heart } from 'lucide-react';

export function MiniUtilities() {
  const store = useCharmyStore();
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setDateStr(
        now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* 1. Digital Clock Widget */}
      {store.showClock && (
        <div className="utility-clock-bubble">
          <div className="clock-header">
            <Clock size={12} />
            <span>CHARMY TIME</span>
            <button className="util-close-icon" onClick={() => store.setShowClock(false)}>
              <X size={10} />
            </button>
          </div>
          <div className="clock-time">{timeStr}</div>
          <div className="clock-date">{dateStr}</div>
        </div>
      )}

      {/* 2. Cute Desktop Sticky Note */}
      {store.showNotes && (
        <div className="utility-sticky-note">
          <div className="sticky-pin">
            <Heart size={14} fill="#ff7675" color="#ff7675" />
          </div>
          <div className="sticky-header">
            <span>Daily Notes</span>
            <button className="util-close-icon" onClick={() => store.setShowNotes(false)}>
              <X size={12} />
            </button>
          </div>
          <textarea
            className="sticky-textarea"
            value={store.userNotes}
            onChange={(e) => store.setUserNotes(e.target.value)}
            placeholder="Type your notes here..."
            rows={4}
          />
        </div>
      )}
    </>
  );
}

import React, { useState, useEffect } from 'react';
import { useCharmyStore } from '../store/useCharmyStore';
import { X } from 'lucide-react';

export function DialogBubble() {
  const store = useCharmyStore();
  const [shouldRender, setShouldRender] = useState(store.dialogVisible);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    if (store.dialogVisible) {
      setShouldRender(true);
      setIsFadingOut(false);
    } else {
      setIsFadingOut(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsFadingOut(false);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [store.dialogVisible]);

  if (!shouldRender) return null;

  const isHanging = store.displayMode === 'hanging';

  return (
    <div className={`dialog-bubble-container ${isHanging ? 'hanging' : ''} ${isFadingOut ? 'fading-out' : ''}`}>
      <div 
        className="dialog-bubble" 
        title="Click for another message" 
        onClick={() => store.triggerFriendlyMessage()}
      >
        <div className="dialog-header">
          <span className="dialog-name">CHARMY 🧸</span>
          <button
            className="dialog-close-btn"
            title="Dismiss"
            onClick={(e) => {
              e.stopPropagation();
              store.hideDialog();
            }}
          >
            <X size={11} />
          </button>
        </div>
        <p className="dialog-text">{store.dialogText}</p>
        <div className="dialog-tail" />
      </div>
    </div>
  );
}

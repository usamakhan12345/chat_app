import React, { useState, useEffect, useRef } from 'react';
import Picker from 'emoji-picker-react';
import { Smile } from 'lucide-react';

const EmojiPicker = ({ onSelectEmoji }) => {
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setShowPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleEmojiClick = (emojiData) => {
    onSelectEmoji(emojiData.emoji);
  };

  return (
    <div className="emoji-picker-container" ref={pickerRef}>
      <button
        type="button"
        className={`emoji-trigger-btn ${showPicker ? 'active' : ''}`}
        onClick={() => setShowPicker(!showPicker)}
        title="Add emoji"
      >
        <Smile className="emoji-icon" />
      </button>

      {showPicker && (
        <div className="emoji-popover">
          <Picker
            onEmojiClick={handleEmojiClick}
            theme="dark"
            lazyLoadEmojis={true}
            searchDisabled={false}
            skinTonesDisabled={true}
            previewConfig={{ showPreview: false }}
            height={320}
            width={280}
          />
        </div>
      )}
    </div>
  );
};

export default EmojiPicker;

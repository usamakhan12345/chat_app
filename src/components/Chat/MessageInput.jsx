import React, { useState, useRef } from 'react';
import { Send } from 'lucide-react';
import EmojiPicker from './EmojiPicker';

const MessageInput = ({ onSendMessage }) => {
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    onSendMessage(text);
    setText('');
    inputRef.current?.focus();
  };

  const handleSelectEmoji = (emoji) => {
    setText((prevText) => prevText + emoji);
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className="message-input-form">
      <div className="input-container glass">
        <EmojiPicker onSelectEmoji={handleSelectEmoji} />
        
        <input
          type="text"
          ref={inputRef}
          className="message-input"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        
        <button type="submit" className="send-btn" disabled={!text.trim()} title="Send message">
          <Send className="send-icon" />
        </button>
      </div>
    </form>
  );
};

export default MessageInput;

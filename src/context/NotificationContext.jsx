import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';

const NotificationContext = createContext();

export const useNotification = () => {
  return useContext(NotificationContext);
};

export const NotificationProvider = ({ children }) => {
  const { authUser, token, API_URL } = useAuth();
  const { socket } = useSocket();

  // Notification States
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('talkify-notification-settings');
    return saved ? JSON.parse(saved) : { soundEnabled: true, browserNotificationsEnabled: false };
  });

  const [unreadCounts, setUnreadCounts] = useState(() => {
    const saved = localStorage.getItem('talkify-unread-counts');
    return saved ? JSON.parse(saved) : {};
  });

  const [toasts, setToasts] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  
  // Contacts cache states
  const [contacts, setContacts] = useState([]);
  const [contactsMap, setContactsMap] = useState({});
  const [loadingContacts, setLoadingContacts] = useState(false);

  // Refs for socket callbacks (to prevent stale closures)
  const activeChatIdRef = useRef(activeChatId);
  const contactsMapRef = useRef(contactsMap);
  const settingsRef = useRef(settings);

  useEffect(() => { activeChatIdRef.current = activeChatId; }, [activeChatId]);
  useEffect(() => { contactsMapRef.current = contactsMap; }, [contactsMap]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);

  // Load contacts list
  const fetchContacts = async () => {
    if (!token) return;
    setLoadingContacts(true);
    try {
      const res = await fetch(`${API_URL}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setContacts(data);
        const mapping = {};
        data.forEach(user => {
          mapping[user._id] = user;
        });
        setContactsMap(mapping);
      }
    } catch (error) {
      console.error('Failed to load contacts for notifications:', error);
    } finally {
      setLoadingContacts(false);
    }
  };

  useEffect(() => {
    if (authUser && token) {
      fetchContacts();
    } else {
      setContacts([]);
      setContactsMap({});
    }
  }, [authUser, token]);

  // Synthesize a pleasant chime sound via the Web Audio API
  const playNotificationSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const now = ctx.currentTime;
      
      // Node 1: High tone (C6)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1046.50, now); 
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.12, now + 0.04);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.25);
      
      // Node 2: Bright harmonic (G6) shortly after
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1567.98, now + 0.08); 
      gain2.gain.setValueAtTime(0, now + 0.08);
      gain2.gain.linearRampToValueAtTime(0.12, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.35);
    } catch (err) {
      console.warn('Web Audio synthesis blocked or failed:', err);
    }
  };

  // Web Notifications API Permissions
  const requestBrowserNotificationPermission = async () => {
    if (!('Notification' in window)) {
      console.warn('Browser does not support notifications');
      return false;
    }
    
    try {
      const permission = await Notification.requestPermission();
      const granted = permission === 'granted';
      updateSettings({ browserNotificationsEnabled: granted });
      return granted;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  };

  const updateSettings = (newSettings) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('talkify-notification-settings', JSON.stringify(updated));
      return updated;
    });
  };

  const addToast = (senderId, senderName, text, profilePic) => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, senderId, senderName, text, profilePic }]);
    
    // Clear toast automatically after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const clearUnreadCount = (userId) => {
    setUnreadCounts(prev => {
      const updated = { ...prev, [userId]: 0 };
      localStorage.setItem('talkify-unread-counts', JSON.stringify(updated));
      return updated;
    });
  };

  // Socket Listener for incoming messages
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message) => {
      // Ignore if user is currently looking at this exact chat window
      if (activeChatIdRef.current === message.senderId) return;

      const sender = contactsMapRef.current[message.senderId];
      const senderName = sender ? sender.name : 'Someone';
      const senderPic = sender ? sender.profilePic : '';

      // Increment local unread counts
      setUnreadCounts(prev => {
        const currentCount = prev[message.senderId] || 0;
        const updated = { ...prev, [message.senderId]: currentCount + 1 };
        localStorage.setItem('talkify-unread-counts', JSON.stringify(updated));
        return updated;
      });

      // Play audio chime
      if (settingsRef.current.soundEnabled) {
        playNotificationSound();
      }

      // Show in-app slide toast banner
      addToast(message.senderId, senderName, message.text, senderPic);

      // Trigger native browser notification
      if (settingsRef.current.browserNotificationsEnabled && Notification.permission === 'granted') {
        try {
          const notification = new Notification(`New message from ${senderName}`, {
            body: message.text,
            icon: senderPic || '/favicon.svg',
            tag: message.senderId, // Merge notifications from same sender
          });
          
          notification.onclick = () => {
            window.focus();
            // Custom click event handler could call onSelectUser
            const customEvent = new CustomEvent('select-chat-user', { detail: message.senderId });
            window.dispatchEvent(customEvent);
            notification.close();
          };
        } catch (e) {
          console.error('Failed to trigger browser Notification:', e);
        }
      }
    };

    socket.on('newMessage', handleNewMessage);

    return () => {
      socket.off('newMessage', handleNewMessage);
    };
  }, [socket]);

  return (
    <NotificationContext.Provider
      value={{
        settings,
        unreadCounts,
        toasts,
        contacts,
        loadingContacts,
        fetchContacts,
        updateSettings,
        clearUnreadCount,
        setActiveChatId,
        playNotificationSound,
        requestBrowserNotificationPermission,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

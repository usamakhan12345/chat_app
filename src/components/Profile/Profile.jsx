import React, { useState, useRef } from 'react';
import { Camera, User, Mail, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import './Profile.scss';

const Profile = () => {
  const { authUser, updateProfile } = useAuth();
  const { settings, updateSettings, requestBrowserNotificationPermission } = useNotification();
  
  const [name, setName] = useState(authUser?.name || '');
  const [email, setEmail] = useState(authUser?.email || '');
  const [profilePic, setProfilePic] = useState(authUser?.profilePic || '');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      return setStatus({
        type: 'error',
        message: 'Image size should be less than 2MB',
      });
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfilePic(reader.result);
      setStatus({ type: '', message: '' });
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const handleBrowserNotificationsToggle = async (e) => {
    const checked = e.target.checked;
    if (checked) {
      const granted = await requestBrowserNotificationPermission();
      if (!granted) {
        alert('Permission for desktop notifications was denied. Please enable them in your browser site settings.');
      }
    } else {
      updateSettings({ browserNotificationsEnabled: false });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      await updateProfile({
        name,
        email,
        profilePic,
      });
      setStatus({
        type: 'success',
        message: 'Profile updated successfully!',
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Failed to update profile',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-card glass animate-fade-in">
        <div className="profile-header">
          <h2>Your Profile</h2>
          <p>Update your personal information and profile picture</p>
        </div>

        {status.message && (
          <div className={`status-alert ${status.type} animate-slide-in`}>
            {status.type === 'error' ? (
              <AlertCircle className="status-icon" />
            ) : (
              <CheckCircle className="status-icon" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="avatar-upload-section">
            <div className="avatar-wrapper" onClick={handleAvatarClick} title="Click to upload picture">
              {profilePic ? (
                <img src={profilePic} alt="Profile" className="profile-avatar-preview" />
              ) : (
                <div className="avatar profile-avatar-placeholder">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="camera-overlay">
                <Camera className="camera-icon" />
              </div>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              style={{ display: 'none' }}
            />
            <span className="upload-tip">Click photo to upload (JPEG/PNG, max 2MB)</span>
          </div>

          <div className="form-group">
            <label htmlFor="profile-name">Full Name</label>
            <div className="input-icon-wrapper">
              <User className="input-icon" />
              <input
                id="profile-name"
                type="text"
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="profile-email">Email Address</label>
            <div className="input-icon-wrapper">
              <Mail className="input-icon" />
              <input
                id="profile-email"
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="notification-settings-section">
            <h3 className="settings-title">Notification Preferences</h3>
            
            <div className="setting-toggle">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                />
                <span>Enable Sound Notifications</span>
              </label>
            </div>

            <div className="setting-toggle">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={settings.browserNotificationsEnabled}
                  onChange={handleBrowserNotificationsToggle}
                />
                <span>Enable Desktop Browser Notifications</span>
              </label>
            </div>
          </div>

          <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
            {loading ? 'Saving Changes...' : (
              <>
                <Save className="btn-icon" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;

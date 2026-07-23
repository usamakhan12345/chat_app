import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { KeyRound, Send, ArrowLeft, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Auth.scss';

const VerifyOTP = () => {
  const { tempVerifyEmail, verifyOTP, resendOTP } = useAuth();
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState(tempVerifyEmail || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const [debugOtp, setDebugOtp] = useState(location.state?.debugOtp || '');

  // Redirect to login if email is not available
  useEffect(() => {
    if (!email) {
      setError('Please log in or register first to receive an OTP code.');
    }
  }, [email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (otp.length !== 6) {
      return setError('OTP must be exactly 6 digits');
    }

    setLoading(true);
    try {
      await verifyOTP(email, otp);
      setSuccess('Verification successful! Logging in...');
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return;
    
    setError('');
    setSuccess('');
    setResending(true);
    
    try {
      const data = await resendOTP(email);
      setSuccess(data.message || 'OTP resent successfully!');
      if (data.debugOtp) {
        setDebugOtp(data.debugOtp);
      }
    } catch (err) {
      setError(err.message || 'Failed to resend OTP.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass animate-fade-in">
        <div className="auth-header">
          <div className="auth-logo-bg">
            <KeyRound className="auth-logo" />
          </div>
          <h2>Verify Account</h2>
          <p>We've sent a 6-digit OTP code to verify your email address</p>
        </div>

        {error && (
          <div className="auth-error animate-slide-in">
            <AlertCircle className="status-icon" style={{ marginRight: '0.5rem', width: '18px', height: '18px' }} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="auth-error animate-slide-in" style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: '#a7f3d0' }}>
            <CheckCircle className="status-icon" style={{ marginRight: '0.5rem', width: '18px', height: '18px' }} />
            <span>{success}</span>
          </div>
        )}

        {email ? (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Verifying Email</label>
              <input
                type="email"
                className="input-field"
                value={email}
                disabled
                style={{ opacity: 0.7, cursor: 'not-allowed', background: 'rgba(255, 255, 255, 0.02)' }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="otp">Enter 6-Digit OTP</label>
              <div className="input-icon-wrapper">
                <KeyRound className="input-icon" />
                <input
                  id="otp"
                  type="text"
                  pattern="\d{6}"
                  maxLength={6}
                  className="input-field"
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // Numeric only
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading || otp.length !== 6}>
              {loading ? 'Verifying...' : (
                <>
                  <Send className="btn-icon" style={{ width: '18px', height: '18px' }} />
                  <span>Verify Account</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <button onClick={() => navigate('/login')} className="btn btn-secondary w-full" style={{ marginTop: '1rem' }}>
            <ArrowLeft className="btn-icon" style={{ width: '18px', height: '18px' }} />
            <span>Back to Login</span>
          </button>
        )}

        {email && (
          <div className="auth-footer" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
            <button
              onClick={handleResend}
              className="btn btn-secondary"
              disabled={resending}
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', width: 'fit-content', margin: '0 auto' }}
            >
              <RefreshCw className={`btn-icon ${resending ? 'animate-spin' : ''}`} style={{ width: '14px', height: '14px', animation: resending ? 'spin 1s infinite linear' : 'none' }} />
              <span>{resending ? 'Resending...' : 'Resend OTP Code'}</span>
            </button>
            <p>
              Want to use a different account? <span onClick={() => { localStorage.removeItem('temp-verify-email'); navigate('/login'); }} style={{ color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: 6, textDecoration: 'underline' }}>Log in</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyOTP;

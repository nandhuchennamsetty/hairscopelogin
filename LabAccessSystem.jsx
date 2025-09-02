import React from 'react';
import { Eye, EyeClosed } from 'lucide-react';
import './LabAccessSystem.css';

const { useState, useEffect } = React;

// Hardcoded user credentials
const USER_CREDENTIALS = {
  username: 'HairScopeMember',
  password: 'HairScope123@',
};

// Session time in milliseconds (10 minutes)
const SESSION_TIME = 10 * 60 * 1000;

const LabAccessSystem = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [remainingTime, setRemainingTime] = useState(SESSION_TIME);
  const [sessionStarted, setSessionStarted] = useState(null);
  const [timeExhausted, setTimeExhausted] = useState(false);
  const [animationTrigger, setAnimationTrigger] = useState(false);

  // Handle login
  const handleLogin = (e) => {
    e.preventDefault();

    if (timeExhausted) {
      setError('Your session has expired. Access denied.');
      return;
    }

    if (username === USER_CREDENTIALS.username && password === USER_CREDENTIALS.password) {
      // Start animation
      setAnimationTrigger(true);

      // After animation completes, authenticate user
      setTimeout(() => {
        setIsAuthenticated(true);
        setSessionStarted(Date.now());
        setError('');
        setAnimationTrigger(false);
      }, 2000);
    } else {
      setError('Invalid credentials. Please try again.');
    }
  };

  // Handle logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    setUsername('');
    setPassword('');
    setSessionStarted(null);

    // If time is not exhausted, keep the remaining time
    if (remainingTime > 0 && !timeExhausted) {
      // Remaining time is already set in state
    } else {
      setRemainingTime(SESSION_TIME);
      setTimeExhausted(false);
    }
  };

  // Timer effect
  useEffect(() => {
    let timer;

    if (isAuthenticated && sessionStarted) {
      timer = setInterval(() => {
        const elapsed = Date.now() - sessionStarted;
        const newRemainingTime = SESSION_TIME - elapsed;

        if (newRemainingTime <= 0) {
          setRemainingTime(0);
          setTimeExhausted(true);
          setIsAuthenticated(false);
          clearInterval(timer);
        } else {
          setRemainingTime(newRemainingTime);
        }
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [isAuthenticated, sessionStarted]);

  // Format time for display
  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className='container'>
      {animationTrigger && (
        <div className='doors'>
          <div className='door left slide-left'></div>
          <div className='door right slide-right'></div>
        </div>
      )}

      {!isAuthenticated ? (
        <>
          <h1>Lab Access Control</h1>
          <form onSubmit={handleLogin}>
            <div className='input-group'>
              <label htmlFor='username'>Username</label>
              <input
                type='text'
                id='username'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder='Enter your username'
                required
              />
            </div>
            <div className='input-group'>
              <label htmlFor='password'>Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                id='password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='Enter your password'
                required
              />
              <span className='password-toggle material-icons' onClick={togglePasswordVisibility}>
                {showPassword ? <EyeClosed/> : <Eye/>}
              </span>
            </div>
            <button type='submit'>Enter Lab</button>
          </form>
          <div className='error-message'>{error}</div>
          {timeExhausted && (
            <div className='status-message'>
              Your session has expired. Please contact administrator.
            </div>
          )}
          {remainingTime < SESSION_TIME && !timeExhausted && (
            <div className='status-message'>Remaining time: {formatTime(remainingTime)}</div>
          )}
        </>
      ) : (
        <div className='lab-interior'>
          <h1>Welcome to the Lab</h1>
          <div className='timer'>{formatTime(remainingTime)}</div>
          <p>You have access to the lab facilities</p>
          <button className='exit-btn' onClick={handleLogout}>
            Exit Lab
          </button>
        </div>
      )}
      </div>
      
  );
};
export default LabAccessSystem;

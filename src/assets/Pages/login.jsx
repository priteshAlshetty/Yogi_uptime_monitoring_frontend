import React, { useState } from 'react';
import './CSS/login.css';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
// import Footer from '../../Components/Footer/Footer';
import PageHeader from '../../Components/PageHeader/PageHeader'
// import Logo from '../icon/logo.jpeg';

function LoginPage() {
  const [email, setEmail] = useState('admin@mq.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    // Basic hardcoded login validation
   if (
  (email === 'admin@mq.com' && password === 'admin') || 
  (email === 'operator@mq.com' && password === 'operator')
) {
       alert('Login Succesful');
       
      window.location.href = '/summary'; // Redirect after successful login
    } else {
      setError('Invalid email or password');
    }
  };

  return (<>
 
    <div className="login-page">
      <div className="login-container">
        {/* Login Form Section */}
        <div className="login-left">
          {/* <img src={Logo} alt="Company Logo" className="Logo" /> */}
          <form className="Form" onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Email Address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <p className="error-message">{error}</p>}
            <button type="submit" className="login-btn">LOGIN</button>
          </form>
        </div>

        {/* Right Section - Static Text */}
        <div className="login-right">
          <img src="/logo.jpeg" alt="Logo" className="logo-login" />
          {/* <h2>Yogi Kanthika Dashboard</h2> */}
          <h1>Welcome Back!</h1>
          <p>Please login with your credentials.</p>
        </div>
      </div>
       
    </div>
 <div className='footer'>©  Multiquadrant Industrial Controls (I) Pvt. Ltd. 2025</div>
    </>
  );

}

export default LoginPage;

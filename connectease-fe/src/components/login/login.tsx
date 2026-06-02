import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn } from 'lucide-react';
import { authService } from '../../services/authService';
import { Logo } from '../common/Logo';
import './login.css';

export const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authService.login(username, password);
      navigate('/');
    } catch (err) {
      setError('Credenziali non valide. Riprova.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card animate-fade-in">
        <div className="login-header">
          <Logo className="justify-content-center mb-4" />
          <p className="login-subtitle">Il social network della tua azienda</p>
        </div>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label className="form-label">Username</label>
            <div className="input-container">
              <Mail className="input-icon" size={20} />
              <input 
                type="text" 
                className="input-field" 
                placeholder="il_tuo_username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-container">
              <Lock className="input-icon" size={20} />
              <input 
                type="password" 
                className="input-field" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-login">
            <span>Accedi</span>
            <LogIn size={20} />
          </button>
        </form>

        <div className="login-footer">
          <p>Non hai un account? <Link to="/register">Registrati qui</Link></p>
          <p><a href="#" className="it-contact">Hai problemi con l'accesso? Contatta l'IT</a></p>
        </div>
      </div>
    </div>
  );
};

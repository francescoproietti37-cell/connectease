import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Building, UserPlus, ArrowRight } from 'lucide-react';
import { authService } from '../../services/authService';
import { Logo } from '../common/Logo';
import './register.css';

export const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    department: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await authService.register(formData);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Errore durante la registrazione. Riprova.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card animate-fade-in">
        <div className="register-header">
          <Logo className="justify-content-center mb-4" />
          <p className="register-subtitle">Crea il tuo profilo aziendale in pochi secondi</p>
        </div>

        {error && (
          <div className="register-error">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="register-form">
          <div className="form-group">
            <label className="form-label">Nome</label>
            <div className="input-container">
              <User className="input-icon" size={20} />
              <input 
                name="firstName"
                type="text" 
                className="input-field" 
                placeholder="Mario"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Cognome</label>
            <div className="input-container">
              <User className="input-icon" size={20} />
              <input 
                name="lastName"
                type="text" 
                className="input-field" 
                placeholder="Rossi"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group full-width">
            <label className="form-label">Dipartimento</label>
            <div className="input-container">
              <Building className="input-icon" size={20} />
              <select 
                name="department"
                className="input-field" 
                value={formData.department}
                onChange={handleChange as any}
                required
              >
                <option value="" disabled>Seleziona Reparto</option>
                <option value="IT">IT & Sviluppo</option>
                <option value="Marketing">Marketing</option>
                <option value="HR">Risorse Umane</option>
                <option value="Sales">Vendite</option>
                <option value="Finance">Amministrazione</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Username</label>
            <div className="input-container">
              <UserPlus className="input-icon" size={20} />
              <input 
                name="username"
                type="text" 
                className="input-field" 
                placeholder="m.rossi"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Aziendale</label>
            <div className="input-container">
              <Mail className="input-icon" size={20} />
              <input 
                name="email"
                type="email" 
                className="input-field" 
                placeholder="mario.rossi@azienda.it"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group full-width">
            <label className="form-label">Password</label>
            <div className="input-container">
              <Lock className="input-icon" size={20} />
              <input 
                name="password"
                type="password" 
                className="input-field" 
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-register full-width"
            disabled={loading}
          >
            <span>{loading ? 'Registrazione...' : 'Crea Account'}</span>
            <ArrowRight size={22} />
          </button>
        </form>

        <div className="register-footer">
          <p>Hai già un account? <Link to="/login">Accedi qui</Link></p>
        </div>
      </div>
    </div>
  );
};

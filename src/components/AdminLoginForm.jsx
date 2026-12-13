'use client';

import { useState } from 'react';

export default function AdminLoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo iniciar sesión.');
      window.location.href = '/admin';
    } catch (submitError) {
      setError(submitError.message);
      setLoading(false);
    }
  }

  return (
    <div className="admin-auth-card">
      <img src="/logo.png" alt="Carpintería NyJ" className="admin-auth-logo" />
      <h1 className="admin-auth-title">Panel de administración</h1>
      <p className="admin-auth-subtitle">
        Ingresa con tu cuenta de Supabase para gestionar el catálogo.
      </p>

      <form onSubmit={handleSubmit} className="admin-auth-form">
        <label className="admin-field">
          <span className="admin-label">Correo</span>
          <input
            className="admin-input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="admin-field">
          <span className="admin-label">Contraseña</span>
          <input
            className="admin-input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        {error && <p className="admin-error-msg">{error}</p>}
        <button type="submit" className="btn btn-primary admin-full-btn" disabled={loading}>
          {loading ? 'Iniciando sesión…' : 'Iniciar sesión'}
        </button>
      </form>
    </div>
  );
}

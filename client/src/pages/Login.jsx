import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLink } from 'react-icons/fi';
import { api } from '../utils/api';

export default function Login() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.login(password);
      navigate('/');
    } catch {
      setError('Неверный пароль');
      await new Promise((r) => setTimeout(r, 2000));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <FiLink style={{ fontSize: '2.5rem', color: 'var(--primary)', display: 'block', margin: '0 auto 1rem' }} />
        <h1>Шорткаттер</h1>
        <p>Админ-панель для управления короткими ссылками</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Пароль администратора</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              autoFocus
              disabled={loading}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Проверка…' : 'Войти'}
          </button>
          {error && <p className="login-error">{error}</p>}
        </form>
      </div>
    </div>
  );
}

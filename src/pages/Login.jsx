import { useState } from 'react';
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import { FormInput, useToast } from '../components/UI';
import { useAuth } from '../context';
import { rules, labels, validateAll } from '../utils';

export default function Login() {
  const { user, login, register, guest } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const from = useLocation().state?.from?.pathname || '/';
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const fields = mode === 'login' ? ['email', 'password'] : ['name', 'email', 'password', 'confirm'];

  const onChange = ({ target: { name, value } }) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (errors[name]) setErrors({ ...errors, [name]: rules[name](value, next) });
  };
  const onBlur = ({ target: { name } }) => setErrors({ ...errors, [name]: rules[name](values[name], values) });

  const onSubmit = (e) => {
    e.preventDefault();
    const found = validateAll(fields, values);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    const email = values.email.trim().toLowerCase();
    const problem = mode === 'login' ? login({ email, password: values.password }) : register({ name: values.name.trim(), email, password: values.password });
    if (problem) return setErrors({ form: problem });
    addToast(mode === 'login' ? 'Welcome back!' : 'Account created.', 'success');
    navigate(from, { replace: true });
  };

  if (user) return <Navigate to="/" replace />;

  return (
    <main className="auth-wrapper">
      <form className="card auth-card" onSubmit={onSubmit} noValidate>
        <h1>{mode === 'login' ? 'Sign in' : 'Create your account'}</h1>
        <p className="muted">Your account and scores are saved on this device only.</p>
        {fields.map((f) => (
          <FormInput key={f} name={f} label={labels[f]} type={f === 'email' ? 'email' : f === 'name' ? 'text' : 'password'} value={values[f]} error={errors[f]} onChange={onChange} onBlur={onBlur} />
        ))}
        {errors.form && <div className="form-error" role="alert">{errors.form}</div>}
        <button type="submit" className="btn btn-primary">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
        <button type="button" className="btn btn-outline" onClick={() => { guest(); navigate(from, { replace: true }); }}>Continue as guest</button>
        <p className="muted">
          {mode === 'login' ? 'New here? ' : 'Already registered? '}
          <button type="button" className="link-btn" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErrors({}); }}>
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
        <p className="muted">Prefer a dedicated form? <Link to="/register" className="link-btn">Go to the Register page</Link></p>
      </form>
    </main>
  );
}

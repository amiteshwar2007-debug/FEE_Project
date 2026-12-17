import { useState } from 'react';
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import { FormInput, useToast } from '../components/UI';
import { useAuth } from '../context';
import { rules, labels, validateAll } from '../utils';

const fields = ['name', 'email', 'password', 'confirm'];

export default function Register() {
  const { user, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const from = useLocation().state?.from?.pathname || '/';
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});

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
    const problem = register({ name: values.name.trim(), email: values.email.trim().toLowerCase(), password: values.password });
    if (problem) return setErrors({ form: problem });
    addToast('Account created.', 'success');
    navigate(from, { replace: true });
  };

  if (user) return <Navigate to="/" replace />;

  return (
    <main className="auth-wrapper">
      <form className="card auth-card" onSubmit={onSubmit} noValidate>
        <h1>Create your account</h1>
        <p className="muted">Register to save your quiz scores and history on this device.</p>
        {fields.map((f) => (
          <FormInput key={f} name={f} label={labels[f]} type={f === 'email' ? 'email' : f === 'name' ? 'text' : 'password'} value={values[f]} error={errors[f]} onChange={onChange} onBlur={onBlur} autoComplete={f === 'password' || f === 'confirm' ? 'new-password' : 'on'} />
        ))}
        {errors.form && <div className="form-error" role="alert">{errors.form}</div>}
        <button type="submit" className="btn btn-primary">Create account</button>
        <p className="muted">Already registered? <Link to="/login" className="link-btn">Sign in</Link></p>
      </form>
    </main>
  );
}

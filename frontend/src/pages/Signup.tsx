import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import CustomizedInput from '../components/shared/CustomizedInput';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../helpers/api-communicator';

const Signup = () => {
  const auth = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (auth.isLoggedIn) {
    return <Navigate to="/chat" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '');
    const confirmPassword = String(formData.get('confirmPassword') || '');

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      setIsSubmitting(true);
      await auth.signup(name, email, password);
      toast.success('Account created successfully');
      navigate('/chat', { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to create account'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-card">
      <p className="eyebrow">Start your workspace</p>
      <h1>Create an account</h1>
      <p className="muted">Create an account to start using Nexus AI.</p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <CustomizedInput autoComplete="name" label="Full name" name="name" type="text" />
        <CustomizedInput autoComplete="email" label="Email" name="email" type="email" />
        <CustomizedInput
          autoComplete="new-password"
          label="Password"
          minLength={6}
          name="password"
          type="password"
        />
        <CustomizedInput
          autoComplete="new-password"
          label="Confirm password"
          minLength={6}
          name="confirmPassword"
          type="password"
        />
        <button className="primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
    </section>
  );
};

export default Signup;

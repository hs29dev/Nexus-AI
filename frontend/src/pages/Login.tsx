import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import CustomizedInput from '../components/shared/CustomizedInput';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../helpers/api-communicator';

const Login = () => {
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const destination = (location.state as { from?: string } | null)?.from || '/chat';

  if (auth.isLoggedIn) {
    return <Navigate to="/chat" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '');

    try {
      setIsSubmitting(true);
      await auth.login(email, password);
      toast.success('Signed in successfully');
      navigate(destination, { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to sign in'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-card">
      <p className="eyebrow">Welcome back</p>
      <h1>Sign in</h1>
      <p className="muted">Sign in to continue to your Nexus AI workspace.</p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <CustomizedInput autoComplete="email" label="Email" name="email" type="email" />
        <CustomizedInput
          autoComplete="current-password"
          label="Password"
          minLength={6}
          name="password"
          type="password"
        />
        <button className="primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
      <p className="auth-switch">New to Nexus AI? <Link to="/signup">Create an account</Link></p>
    </section>
  );
};

export default Login;

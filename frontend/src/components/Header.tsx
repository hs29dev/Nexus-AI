import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const auth = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await auth.logout();
      toast.success('Signed out');
      navigate('/');
    } catch {
      toast.error('Unable to sign out. Please try again.');
    }
  };

  return (
    <header className="site-header">
      <Link className="brand" to="/">Nexus AI</Link>
      <nav aria-label="Main navigation">
        {auth.isLoading ? null : auth.isLoggedIn ? (
          <>
            <span className="user-label">{auth.user?.name}</span>
            <Link to="/chat">Knowledge chat</Link>
            <button className="link-button" type="button" onClick={handleLogout}>Sign out</button>
          </>
        ) : (
          <>
            <Link to="/login">Sign in</Link>
            <Link className="nav-cta" to="/signup">Create account</Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;

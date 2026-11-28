import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const auth = useAuth();

  return (
    <section className="hero">
      <p className="eyebrow">Knowledge, connected</p>
      <h1>Your documents, ready for conversation.</h1>
      <p>Sign in to continue to your Nexus AI workspace.</p>
      <Link className="button-link" to={auth.isLoggedIn ? '/chat' : '/signup'}>
        {auth.isLoggedIn ? 'Open workspace' : 'Get started'}
      </Link>
    </section>
  );
};

export default Home;

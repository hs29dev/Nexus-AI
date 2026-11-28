import { useAuth } from '../context/AuthContext';

const Chat = () => {
  const { user } = useAuth();

  return (
    <section className="hero">
      <p className="eyebrow">Workspace</p>
      <h1>Welcome, {user?.name}.</h1>
      <p>Your authenticated Nexus AI workspace is ready.</p>
    </section>
  );
};

export default Chat;

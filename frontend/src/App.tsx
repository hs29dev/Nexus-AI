import './App.css';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Header from './components/Header';
import Chat from './pages/Chat';
import Home from './pages/Home';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Signup from './pages/Signup';

function ProtectedChat() {
  const auth = useAuth();
  const location = useLocation();

  if (auth.isLoading) {
    return <p className="status-message">Checking your session...</p>;
  }

  if (!auth.isLoggedIn || !auth.user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Chat />;
}

function App() {
  const auth = useAuth();

  return (
    <>
      <Header />
      {auth.authError && <p className="notice" role="status">{auth.authError}</p>}
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/login"
            element={auth.isLoggedIn ? <Navigate to="/chat" replace /> : <Login />}
          />
          <Route
            path="/signup"
            element={auth.isLoggedIn ? <Navigate to="/chat" replace /> : <Signup />}
          />
          <Route path="/chat" element={<ProtectedChat />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default App;

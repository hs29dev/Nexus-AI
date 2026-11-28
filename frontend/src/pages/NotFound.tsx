import { Link } from 'react-router-dom';

const NotFound = () => (
  <section className="hero">
    <h1>Page not found</h1>
    <Link to="/">Return home</Link>
  </section>
);

export default NotFound;

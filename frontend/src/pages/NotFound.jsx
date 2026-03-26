import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function NotFound() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center px-4">
        <div className="text-8xl mb-4">🌾</div>
        <h1 className="text-5xl font-bold text-gray-300 mb-3">404</h1>
        <h2 className="text-xl font-semibold text-gray-600 mb-2">Page Not Found</h2>
        <p className="text-gray-400 mb-6">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary px-8">Go Home</Link>
      </div>
      <Footer />
    </>
  );
}

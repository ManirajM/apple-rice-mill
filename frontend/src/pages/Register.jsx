import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '', street: '', city: '', state: '', pincode: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    try {
      const payload = {
        name: form.name, email: form.email, password: form.password, phone: form.phone,
        address: { street: form.street, city: form.city, state: form.state, pincode: form.pincode }
      };
      const user = await register(payload);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-green-100 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">🌾</div>
            <h1 className="text-2xl font-bold text-gray-800">Create Account</h1>
            <p className="text-gray-500 text-sm mt-1">Join Apple Hi Tech Modern Rice Mill</p>
          </div>
          <div className="card shadow-lg">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Full Name</label>
                  <input className="input" placeholder="Ravi Kumar" value={form.name} onChange={set('name')} required />
                </div>
                <div>
                  <label className="label">Phone Number</label>
                  <input className="input" placeholder="+91 90000 00000" value={form.phone} onChange={set('phone')} required />
                </div>
              </div>
              <div>
                <label className="label">Email Address</label>
                <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
              </div>
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} className="input pr-12" placeholder="Min. 6 characters"
                    value={form.password} onChange={set('password')} minLength={6} required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm min-h-0">
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <div className="relative">
                  <input type={showConfirm ? 'text' : 'password'} className="input pr-12" placeholder="Re-enter password"
                    value={form.confirmPassword} onChange={set('confirmPassword')} minLength={6} required />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm min-h-0">
                    {showConfirm ? '🙈' : '👁️'}
                  </button>
                </div>
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                )}
                {form.confirmPassword && form.password === form.confirmPassword && form.confirmPassword.length >= 6 && (
                  <p className="text-xs text-green-600 mt-1">Passwords match</p>
                )}
              </div>
              <p className="text-sm font-semibold text-gray-600 pt-1">Delivery Address</p>
              <div>
                <label className="label">Street Address</label>
                <input className="input" placeholder="123, Main Street" value={form.street} onChange={set('street')} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="label">City</label>
                  <input className="input" placeholder="Chennai" value={form.city} onChange={set('city')} />
                </div>
                <div>
                  <label className="label">State</label>
                  <input className="input" placeholder="Tamil Nadu" value={form.state} onChange={set('state')} />
                </div>
                <div>
                  <label className="label">Pincode</label>
                  <input className="input" placeholder="600001" value={form.pincode} onChange={set('pincode')} />
                </div>
              </div>
              <button type="submit" disabled={loading || (form.confirmPassword && form.password !== form.confirmPassword)}
                className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2">
                {loading ? <span className="spinner" /> : null}
                {loading ? 'Creating...' : 'Create Account'}
              </button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-4">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 font-medium hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

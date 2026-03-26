import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    toast.success('Message sent! We\'ll get back to you within 24 hours.');
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-primary-600 text-white py-12 px-4 text-center">
          <h1 className="text-3xl font-bold mb-2">Contact Us</h1>
          <p className="text-primary-100">We'd love to hear from you. Reach out anytime!</p>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Info */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-6">Get in Touch</h2>
            <div className="space-y-5">
              {[
                { icon: '📍', title: 'Our Address', lines: ['Ayan kollankondan junction, Rajapalayam road', 'Dhalavaipuram, Krishnapuram, Solaicheri', 'Tamil Nadu 626142, India'] },
                { icon: '📞', title: 'Phone', lines: ['+91 90473 71199'] },
                { icon: '✉️', title: 'Email', lines: ['info@applemodernricemill.com'] },
                { icon: '🕐', title: 'Business Hours', lines: ['Monday – Saturday: 8 AM – 6 PM', 'Sunday: 9 AM – 2 PM'] },
              ].map(item => (
                <div key={item.title} className="flex gap-4 p-4 bg-white rounded-xl border border-gray-100">
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-1">{item.title}</h3>
                    {item.lines.map((l, i) => <p key={i} className="text-sm text-gray-600">{l}</p>)}
                  </div>
                </div>
              ))}
            </div>

            {/* GSTIN */}
            <div className="mt-6 p-4 bg-primary-50 border border-primary-200 rounded-xl text-sm">
              <p className="font-semibold text-primary-700">Company Details</p>
              <p className="text-gray-600 mt-1">Apple Hi Tech Modern Rice Mill</p>
              <p className="text-gray-600">GSTIN: 33AXHPM6066C1ZM</p>
            </div>
          </div>

          {/* Form */}
          <div className="card shadow-sm">
            <h2 className="text-xl font-bold text-gray-800 mb-5">Send a Message</h2>
            {sent ? (
              <div className="text-center py-10">
                <div className="text-5xl mb-3">✅</div>
                <p className="text-green-600 font-semibold">Message Sent!</p>
                <p className="text-gray-500 text-sm mt-1">We'll respond within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="label">Name</label><input className="input" value={form.name} onChange={set('name')} required /></div>
                  <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={set('phone')} /></div>
                </div>
                <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={set('email')} required /></div>
                <div>
                  <label className="label">Subject</label>
                  <select className="input" value={form.subject} onChange={set('subject')} required>
                    <option value="">Select subject...</option>
                    <option>Order Inquiry</option>
                    <option>Bulk Purchase</option>
                    <option>Product Quality</option>
                    <option>Delivery Issue</option>
                    <option>Other</option>
                  </select>
                </div>
                <div><label className="label">Message</label><textarea className="input" rows={4} value={form.message} onChange={set('message')} required /></div>
                <button type="submit" className="btn-primary w-full py-3">Send Message 📨</button>
              </form>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

import React, { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle, Send, HelpCircle } from 'lucide-react';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate send message
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 1000);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Contact Technical Support</h1>
          <p className="text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
            Have inquiries regarding neural weights, API routes, or dashboard operations? Reach out to our system developers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
          
          {/* Info Card (2 cols) */}
          <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">Academic Coordinates</h3>
            
            <div className="space-y-4 text-xs font-semibold text-slate-655">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-medical-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-805">Department of Computer Applications</p>
                  <p className="mt-0.5 text-slate-500">MCA Major Project Division</p>
                  <p className="text-slate-400">Technical University Campus</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-medical-600 flex-shrink-0" />
                <div>
                  <p className="font-bold text-slate-805">support@brainai.org</p>
                  <p className="text-slate-400">Project developer email</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-medical-600 flex-shrink-0" />
                <div>
                  <p className="font-bold text-slate-805">+91 98765 43210</p>
                  <p className="text-slate-400">Helpdesk line (Mon-Fri)</p>
                </div>
              </div>
            </div>

            {/* Project Support notice */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start space-x-2.5">
              <HelpCircle className="w-5 h-5 text-medical-600 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-500 leading-normal">
                For queries relating to connecting Flask backend services using Axios wrappers, consult the README integration guide.
              </p>
            </div>
          </div>

          {/* Form Card (3 cols) */}
          <div className="md:col-span-3 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            {success ? (
              <div className="py-12 text-center space-y-4">
                <div className="flex justify-center">
                  <div className="bg-emerald-50 p-2.5 rounded-full text-emerald-600 border border-emerald-150">
                    <CheckCircle className="w-10 h-10 animate-bounce" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Message Dispatched</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Thank you for reaching out. The developer panel will review your project feedback shortly.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="bg-slate-50 border border-slate-250 text-slate-700 hover:bg-slate-100 text-xs font-bold px-4 py-2 rounded-lg transition"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold text-slate-700 uppercase tracking-wider">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2 normal-case tracking-normal">Technical Feedback Form</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-2">Your Name</label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 font-semibold normal-case focus:outline-none focus:ring-2 focus:ring-medical-500"
                      placeholder="e.g. Dr. Watson"
                    />
                  </div>
                  <div>
                    <label className="block mb-2">Email Address</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 font-semibold normal-case focus:outline-none focus:ring-2 focus:ring-medical-500"
                      placeholder="e.g. watson@hosp.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-2">Subject</label>
                  <input
                    required
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-955 font-semibold normal-case focus:outline-none focus:ring-2 focus:ring-medical-500"
                    placeholder="e.g. Flask backend connection error"
                  />
                </div>

                <div>
                  <label className="block mb-2">Message Description</label>
                  <textarea
                    required
                    rows="4"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-955 font-semibold normal-case focus:outline-none focus:ring-2 focus:ring-medical-500 leading-normal"
                    placeholder="Type details..."
                  ></textarea>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center space-x-1.5 bg-medical-600 hover:bg-medical-700 text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow-sm transition"
                  >
                    <Send className="w-4 h-4" />
                    <span>{loading ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default Contact;

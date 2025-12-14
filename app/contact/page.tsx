'use client';

import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function ContactPage() {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    feedbackType: 'bug'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields are filled
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setSubmitStatus('error');
      return;
    }
    
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitStatus('success');
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: '',
          feedbackType: 'bug'
        });
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <>
      <Header />
      <main className={`min-h-screen pt-16 md:pt-28 relative overflow-hidden ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>
        {/* Hero Background Images - REMOVED */}
        
        <div className="max-w-4xl mx-auto px-2 md:px-6 pb-6 md:pb-20 relative z-10">
          <div className={`rounded-lg md:rounded-2xl shadow-xl p-2.5 md:p-8 lg:p-12 ${
            theme === 'dark' 
              ? 'bg-slate-900/90 border border-slate-700' 
              : 'bg-white/90 border border-gray-200'
          }`}>
            <div className="text-center mb-3 md:mb-12">
              <h1 className={`text-lg md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-1.5 md:mb-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Get in <span className="text-blue-600">Touch</span>
              </h1>
              <p className={`text-[10px] md:text-base lg:text-xl max-w-2xl mx-auto px-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Have feedback, found a bug, or want to suggest a feature? We&apos;d love to hear from you!
              </p>
            </div>

              {/* Suggest a Unit Section */}
            <div className={`rounded-lg md:rounded-2xl p-2 md:p-6 mb-2 md:mb-8 ${theme === 'dark' ? 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-800' : 'bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200'}`}>
              <div className="flex items-start gap-1.5 md:gap-4">
              <div className="text-base md:text-2xl lg:text-3xl">📚</div>
              <div>
                <h2 className={`text-[10px] md:text-base lg:text-xl font-bold mb-0.5 md:mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Missing a Unit or University?
                </h2>
                <p className={`text-[9px] md:text-sm lg:text-base leading-tight md:leading-normal ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Can&apos;t find your unit or university? Help us grow! Select &quot;Suggest a Unit&quot; below and let us know what&apos;s missing. We&apos;ll do our best to add it to the platform.
                </p>
              </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className={`rounded-lg md:rounded-2xl p-2.5 md:p-8 ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} shadow-lg`}>
              <form onSubmit={handleSubmit} className="space-y-2 md:space-y-6">
              {/* Feedback Type */}
              <div>
                <label className={`block text-[9px] md:text-sm font-semibold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  What&apos;s this about?
                </label>
                <select
                  name="feedbackType"
                  value={formData.feedbackType}
                  onChange={handleChange}
                  className={`w-full px-2 md:px-4 py-1.5 md:py-3 rounded-lg border text-[10px] md:text-sm ${
                    theme === 'dark'
                      ? 'bg-slate-700 border-slate-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  required
                >
                  <option value="bug">🐛 Bug Report</option>
                  <option value="feature">💡 Feature Suggestion</option>
                  <option value="suggest-unit">📚 Suggest a Unit</option>
                  <option value="general">⭐ General Feedback</option>
                  <option value="other">📧 Other</option>
                </select>
              </div>

              {/* Name */}
              <div>
                <label className={`block text-[9px] md:text-sm font-semibold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Your Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={`w-full px-2 md:px-4 py-1.5 md:py-3 rounded-lg border text-[10px] md:text-sm ${
                    theme === 'dark'
                      ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className={`block text-[9px] md:text-sm font-semibold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Your Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className={`w-full px-2 md:px-4 py-1.5 md:py-3 rounded-lg border text-[10px] md:text-sm ${
                    theme === 'dark'
                      ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  required
                />
              </div>

              {/* Subject */}
              <div>
                <label className={`block text-[9px] md:text-sm font-semibold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Quick summary of your message"
                  className={`w-full px-2 md:px-4 py-1.5 md:py-3 rounded-lg border text-[10px] md:text-sm ${
                    theme === 'dark'
                      ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  required
                />
              </div>

              {/* Message */}
              <div>
                <label className={`block text-[9px] md:text-sm font-semibold mb-1 md:mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us what's on your mind..."
                  rows={6}
                  className={`w-full px-2 md:px-4 py-1.5 md:py-3 rounded-lg border text-[10px] md:text-sm ${
                    theme === 'dark'
                      ? 'bg-slate-700 border-slate-600 text-white placeholder-gray-400'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-2 md:py-4 rounded-lg font-semibold text-white transition-colors text-[10px] md:text-base ${
                  isSubmitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                }`}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>

              {/* Status Messages */}
              {submitStatus === 'success' && (
                <div className="p-2 md:p-4 rounded-lg bg-green-500/10 border-2 border-green-500 text-green-600 dark:text-green-400 text-center text-[10px] md:text-base">
                  ✅ Message sent successfully! We&apos;ll get back to you soon.
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="p-2 md:p-4 rounded-lg bg-red-500/10 border-2 border-red-500 text-red-600 dark:text-red-400 text-center text-[10px] md:text-base">
                  ❌ Please fill in all fields or try again later. If the issue persists, email us directly at michaeldengyt1@gmail.com
                </div>
              )}
              </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
import { useState, type FormEvent } from 'react';
import SectionWrapper from '../ui/SectionWrapper';
import { Phone, Mail, Github, Linkedin, Send, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const CONTACT_EMAIL = 'surafelbirha@gmail.com';
const CONTACT_URL: string = import.meta.env.VITE_CONTACT_URL || '';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const contactInfo = [
  { icon: Phone, label: 'Phone', value: '+91 7069717408', href: 'tel:+917069717408' },
  { icon: Mail, label: 'Email', value: 'surafelbirha@gmail.com', href: 'mailto:surafelbirha@gmail.com' },
  { icon: Github, label: 'GitHub', value: 'github.com/DevSurafel', href: 'https://github.com/DevSurafel', tracked: true },
  { icon: Linkedin, label: 'LinkedIn', value: 'linkedin.com/in/Surafel-Diriba', href: 'https://linkedin.com/in/Surafel-Diriba', tracked: true },
];

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);

    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();
    if (!name || !EMAIL_RE.test(email) || message.length < 10) {
      setStatus({ type: 'error', message: 'Please enter your name, a valid email and a message of at least 10 characters.' });
      return;
    }

    // The contact backend is optional: without its env vars, fall back to the visitor's mail client.
    if (!CONTACT_URL && !supabase) {
      const subject = encodeURIComponent(`Portfolio contact from ${name}`);
      const body = encodeURIComponent(`${message}\n\n${name} <${email}>`);
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      return;
    }

    setIsSubmitting(true);
    try {
      if (CONTACT_URL) {
        const res = await fetch(CONTACT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, message }),
        });
        if (!res.ok) throw new Error(`Contact service returned HTTP ${res.status}`);
      } else if (supabase) {
        const { error } = await supabase.functions.invoke('send-contact-email', {
          body: { name, email, message },
        });
        if (error) throw error;
      }

      setStatus({ type: 'success', message: 'Message sent successfully! I will get back to you soon.' });
      setFormData({ name: '', email: '', message: '' });
    } catch (error: unknown) {
      console.error('Error sending message:', error);
      setStatus({ type: 'error', message: `Failed to send message. Please try again or email me at ${CONTACT_EMAIL}.` });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SectionWrapper id="contact" className="py-16">
      <h2 className="section-title animated-underline">Get in Touch</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          {contactInfo.map((item) => (
            <div key={item.label} className="contact-card">
              <item.icon className="w-5 h-5 text-primary shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">{item.label}</p>
                <a href={item.href} data-umami-event={item.tracked ? item.label : undefined} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-primary transition-colors">{item.value}</a>
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
          {status && (
            <div className={`p-3 rounded-lg text-sm ${status.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
              {status.message}
            </div>
          )}
          <input 
            type="text" 
            placeholder="Name" 
            aria-label="Name"
            required 
            maxLength={100}
            value={formData.name} 
            onChange={(e) => setFormData({...formData, name: e.target.value})} 
            className="w-full px-4 py-2.5 rounded-lg bg-input text-foreground border border-border text-sm focus:ring-2 focus:ring-primary focus:outline-none"
            disabled={isSubmitting}
          />
          <input 
            type="email" 
            placeholder="Email" 
            aria-label="Email"
            required 
            maxLength={254}
            value={formData.email} 
            onChange={(e) => setFormData({...formData, email: e.target.value})} 
            className="w-full px-4 py-2.5 rounded-lg bg-input text-foreground border border-border text-sm focus:ring-2 focus:ring-primary focus:outline-none"
            disabled={isSubmitting}
          />
          <textarea 
            placeholder="Message" 
            aria-label="Message"
            rows={4} 
            required 
            minLength={10}
            maxLength={5000}
            value={formData.message} 
            onChange={(e) => setFormData({...formData, message: e.target.value})} 
            className="w-full px-4 py-2.5 rounded-lg bg-input text-foreground border border-border text-sm focus:ring-2 focus:ring-primary focus:outline-none resize-none"
            disabled={isSubmitting}
          />
          <button 
            type="submit" 
            data-umami-event="Send Message"
            className="btn-primary w-full inline-flex items-center justify-center gap-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
            ) : (
              <><Send className="w-4 h-4" /> Send Message</>
            )}
          </button>
        </form>
      </div>
    </SectionWrapper>
  );
};

export default Contact;

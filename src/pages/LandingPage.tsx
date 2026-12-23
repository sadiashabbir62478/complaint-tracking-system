import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  Lock,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { APP_IMAGES } from '../data/seedData';
import { storageService } from '../services/storageService';
import { validateEmail } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export function LandingPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Please enter your full name.';
    if (!validateEmail(email)) nextErrors.email = 'Please enter a valid email address.';
    if (!subject.trim()) nextErrors.subject = 'Please add a short subject.';
    if (message.trim().length < 15) {
      nextErrors.message = 'Please share at least 15 characters describing your question.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    storageService.addContactMessage({
      id: `msg-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });

    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    showToast('Message received', 'Our support team will respond within one business day.');
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F7E7CE]/75 via-[#FFF9F5] to-[#FFF9F5]">
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-semibold text-[#9D436D]">
                Customer Complaint & Support Portal
              </p>
              <h1 className="headline-balance mt-4 font-display text-4xl font-bold tracking-tight text-[#3D3035] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                Every customer issue, tracked clearly from report to resolution.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6D5B63] sm:text-lg">
                ResolveIt gives customers a straightforward place to submit complaints, follow progress by ticket ID, and receive direct responses—while giving support teams one clear queue to manage every case.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D989AC] px-6 py-3 text-sm font-semibold text-[#3D3035] shadow-sm hover:bg-[#E8A0BF] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center rounded-lg border border-[#DFCFC5] bg-white px-6 py-3 text-sm font-semibold text-[#3D3035] hover:bg-[#FFF9F5] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
                >
                  Login to Portal
                </Link>
              </div>
              <p className="mt-5 text-xs text-[#7A6870]">
                Have a ticket already?{' '}
                <Link to="/track-complaint" className="font-semibold text-[#9D436D] hover:underline">
                  Track your complaint status
                </Link>{' '}
                or visit the{' '}
                <Link to="/admin/login" className="font-semibold text-[#3D3035] hover:underline">
                  Admin Login
                </Link>
                .
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-[#EBDDD4] bg-[#3D3035] shadow-md">
                <img
                  src={APP_IMAGES.heroWorkspace}
                  alt="Customer support specialists collaborating in a modern daylight office"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-width 4-column proof strip below split */}
          <div className="mt-14 grid grid-cols-2 gap-6 border-t border-[#EBDDD4] pt-10 lg:grid-cols-4">
            <div>
              <p className="font-display text-3xl font-bold tracking-tight text-[#3D3035] tabular-nums">
                &lt; 2 hrs
              </p>
              <p className="mt-1 text-sm text-[#6D5B63]">Average first response time</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tracking-tight text-[#3D3035] tabular-nums">
                98.4%
              </p>
              <p className="mt-1 text-sm text-[#6D5B63]">Tickets resolved within SLA</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tracking-tight text-[#3D3035] tabular-nums">
                100%
              </p>
              <p className="mt-1 text-sm text-[#6D5B63]">Unique ticket ID traceability</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tracking-tight text-[#3D3035] tabular-nums">
                3-step
              </p>
              <p className="mt-1 text-sm text-[#6D5B63]">Visible status workflow</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section — Asymmetric Bento Grid */}
      <section id="features" className="border-t border-[#EBDDD4] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#9D436D]">Capabilities</p>
            <h2 className="headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#3D3035] sm:text-4xl">
              Built for transparency on both sides of support
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#6D5B63]">
              Every screen reduces guesswork by showing exactly where a complaint stands, who responded, and what happens next.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Marquee Feature (col-span-2) */}
            <div className="rounded-2xl border border-[#EBDDD4] bg-[#F7E7CE]/45 p-8 md:col-span-2 flex flex-col justify-between">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3D3035] text-white">
                  <FileSearch className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-[#3D3035]">
                  01. Live Ticket ID Tracking & Timeline
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6D5B63]">
                  Every submitted complaint receives a permanent tracking code such as{' '}
                  <span className="font-mono font-medium text-[#3D3035]">RIT-1001</span>. Customers can check their progress timeline at any time—even before signing in—to verify whether a case is Pending, In Progress, or Resolved.
                </p>
              </div>
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#E8A0BF]/40 pt-5 text-xs">
                <div>
                  <p className="font-semibold text-[#3D3035]">Pending</p>
                  <p className="mt-0.5 text-[#6D5B63]">Logged and assigned to queue</p>
                </div>
                <div>
                  <p className="font-semibold text-[#3D3035]">In Progress</p>
                  <p className="mt-0.5 text-[#6D5B63]">Specialist actively working</p>
                </div>
                <div>
                  <p className="font-semibold text-[#3D3035]">Resolved</p>
                  <p className="mt-0.5 text-[#6D5B63]">Written response & closure</p>
                </div>
              </div>
            </div>

            {/* Feature 02 */}
            <div className="rounded-2xl border border-[#EBDDD4] bg-white p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FBF0F5] text-[#9D436D]">
                <Bell className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-[#3D3035]">
                02. Instant Status Alerts
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6D5B63]">
                Whenever an administrator updates a ticket status or posts a reply, an in-app notification is generated immediately for that customer.
              </p>
            </div>

            {/* Feature 03 */}
            <div className="rounded-2xl border border-[#EBDDD4] bg-white p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FBF0F5] text-[#9D436D]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-[#3D3035]">
                03. Role-Separated Portals
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#6D5B63]">
                Customers only see and manage their own complaints, while administrators authenticate separately to oversee all tickets and registered users.
              </p>
            </div>

            {/* Feature 04 (col-span-2) */}
            <div className="rounded-2xl border border-[#EBDDD4] bg-[#3D3035] p-8 text-white md:col-span-2">
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8A0BF]/25 text-[#E8A0BF]">
                    <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-white">
                    04. Structured Intake & Admin Response Console
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F7E7CE]/90">
                    Guided complaint forms capture category, priority, description, and optional file attachments. On the admin side, powerful search, multi-filter controls, status charts, and direct response threads streamline resolution.
                  </p>
                </div>
                <Link
                  to="/track-complaint"
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#FBF0F5] transition-colors whitespace-nowrap"
                >
                  <span>Try Tracker</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="border-t border-[#EBDDD4] bg-[#FFF9F5] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#9D436D]">Workflow</p>
            <h2 className="headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#3D3035] sm:text-4xl">
              How ResolveIt works
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Submit your complaint',
                description:
                  'Sign in and describe the issue with a category, priority level, and optional screenshot or invoice attachment. You immediately receive a unique ticket ID.',
                icon: MessageSquareText,
              },
              {
                step: '02',
                title: 'Track progress clearly',
                description:
                  'Check your dashboard or enter your ticket ID on the Track page to inspect the visual timeline as your case moves from Pending to In Progress.',
                icon: ShieldCheck,
              },
              {
                step: '03',
                title: 'Receive verified resolution',
                description:
                  'Support administrators post written responses directly on the ticket. You get an instant notification when the issue is resolved.',
                icon: CheckCircle2,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="rounded-2xl border border-[#EBDDD4] bg-white p-8">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-[#9D436D] tabular-nums">
                      Step {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-[#9A8890]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-[#3D3035]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#6D5B63]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-[#EBDDD4] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold text-[#9D436D]">Contact Support</p>
              <h2 className="headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#3D3035] sm:text-4xl">
                Questions before filing a ticket?
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#6D5B63]">
                Reach out to our general inquiry desk for guidance on billing statements, account access, or enterprise support onboarding.
              </p>

              <dl className="mt-8 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#9D436D]" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-[#3D3035]">Email</dt>
                    <dd className="text-[#6D5B63]">support@resolveit.demo</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#9D436D]" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-[#3D3035]">Phone</dt>
                    <dd className="text-[#6D5B63]">+1 (555) 210-8800 (Mon–Fri, 9am–6pm)</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#9D436D]" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-[#3D3035]">Office</dt>
                    <dd className="text-[#6D5B63]">420 Harborview Plaza, Suite 600</dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#EBDDD4] bg-[#FFF9F5] p-6 sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-[#3D3035]">
                      Message sent successfully
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm text-[#6D5B63]">
                      Thank you for contacting ResolveIt. Our team has logged your inquiry and will reply within one business day.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-6 rounded-lg border border-[#DFCFC5] bg-white px-5 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#FFF9F5] transition-colors"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-name" className="block text-sm font-medium text-[#3D3035]">
                          Full name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Jordan Rivera"
                          className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                            errors.name ? 'border-red-400' : 'border-[#DFCFC5]'
                          }`}
                        />
                        {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="block text-sm font-medium text-[#3D3035]">
                          Email address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="jordan@example.com"
                          className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                            errors.email ? 'border-red-400' : 'border-[#DFCFC5]'
                          }`}
                        />
                        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-subject" className="block text-sm font-medium text-[#3D3035]">
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Question about billing support hours"
                        className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                          errors.subject ? 'border-red-400' : 'border-[#DFCFC5]'
                        }`}
                      />
                      {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="block text-sm font-medium text-[#3D3035]">
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="How can our support team help?"
                        className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                          errors.message ? 'border-red-400' : 'border-[#DFCFC5]'
                        }`}
                      />
                      {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center rounded-lg bg-[#D989AC] px-6 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
                    >
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

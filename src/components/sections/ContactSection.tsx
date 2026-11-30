"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { portfolioData } from "@/data/portfolioData";
import MagneticButton from "../ui/MagneticButton";
import { Copy, Check, Send, MessageCircle, Mail, AlertCircle } from "lucide-react";

// 16px font prevents iOS auto-zoom on input focus
const field =
  "w-full px-4 py-3.5 rounded-2xl bg-white border border-ink/25 hover:border-ink/40 text-ink text-base placeholder:text-muted focus:outline-none focus:border-indigo focus:ring-4 focus:ring-indigo/15 transition";

export default function ContactSection() {
  const formspreeId = process.env.NEXT_PUBLIC_FORMSPREE_KEY || "xpwzgqky";
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [customStatus, setCustomStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolioData.personal.email);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCustomStatus("submitting");

    const resetOnSuccess = () => {
      setCustomStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
      requestAnimationFrame(() => successRef.current?.focus());
    };

    // 1. Our own email API route
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) return resetOnSuccess();
    } catch (err) {
      console.warn("Contact API unavailable:", err);
    }

    // 2. Web3Forms
    try {
      const web3res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key:
            process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "8b7d4d42-5f80-4927-a065-4de07137b0b1",
          name: formData.name,
          email: formData.email,
          subject: formData.subject || "Portfolio Contact Inquiry",
          message: formData.message,
        }),
      });
      const web3data = await web3res.json().catch(() => ({}));
      if (web3res.ok && web3data.success) return resetOnSuccess();
    } catch (err) {
      console.warn("Web3Forms unavailable:", err);
    }

    // 3. Formspree
    try {
      const fsRes = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(formData),
      });
      if (fsRes.ok) return resetOnSuccess();
    } catch (err) {
      console.warn("Formspree unavailable:", err);
    }

    setCustomStatus("error");
  };

  const { personal } = portfolioData;
  const update =
    (key: keyof typeof formData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setFormData({ ...formData, [key]: e.target.value });

  const whatsappUrl = `https://wa.me/${personal.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
    "Hi Bharath, I came across your portfolio and would like to connect."
  )}`;

  return (
    <section id="contact" className="relative z-10 scroll-mt-20 py-16 md:py-24 lg:py-32 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16 items-start">

        {/* ── Left: direct contact ── */}
        <div>
          <h2 className="section-title">Let&apos;s build something useful</h2>
          <p className="lede mt-4 md:mt-6">
            Hiring for an AI or full-stack role, or have a product in mind? Email is fastest. I
            usually reply within a day.
          </p>

          {/* ── Mobile: two large full-width CTA buttons ── */}
          <div className="mt-6 md:mt-0 flex flex-col gap-3 lg:hidden">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full min-h-[52px] rounded-2xl bg-emerald text-white text-base font-semibold hover:opacity-90 transition-opacity"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              WhatsApp me
            </a>
            <a
              href={`mailto:${personal.email}?subject=Role%20inquiry%20%2F%20project`}
              className="flex items-center justify-center gap-3 w-full min-h-[52px] rounded-2xl bg-indigo text-white text-base font-semibold hover:bg-indigo-deep transition-colors"
            >
              <Mail className="w-5 h-5" aria-hidden="true" />
              Email me
            </a>
          </div>

          {/* Email address + copy button */}
          <div className="mt-8 md:mt-10 flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${personal.email}?subject=Role%20inquiry%20%2F%20project`}
              className="font-display text-[clamp(1.1rem,3vw,2rem)] font-bold tracking-tight text-ink underline decoration-saffron decoration-[3px] underline-offset-[6px] hover:decoration-indigo transition-colors break-all"
            >
              {personal.email}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="w-10 h-10 rounded-full grid place-items-center border border-line bg-white text-ink-soft hover:text-ink transition-colors cursor-pointer"
              aria-label={copied ? "Email copied" : "Copy email address"}
            >
              {copied ? <Check className="w-4 h-4 text-emerald" /> : <Copy className="w-4 h-4" />}
            </button>
            <span aria-live="polite" className="sr-only">
              {copied ? "Email copied to clipboard" : ""}
            </span>
          </div>

          {/* Desktop: WhatsApp + phone chips */}
          <div className="hidden lg:flex mt-8 flex-wrap gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-line text-sm font-medium text-ink hover:border-emerald/40 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>

        {/* ── Right: form ── */}
        <div className="glass rounded-[var(--radius-glass)] p-6 sm:p-9">
          <AnimatePresence mode="wait" initial={false}>
            {customStatus === "success" ? (
              <motion.div
                ref={successRef}
                key="sent"
                tabIndex={-1}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="py-10 text-center focus:outline-none"
                role="status"
              >
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald grid place-items-center text-white">
                  <Check className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-ink">Message sent</h3>
                <p className="mt-2 text-ink-soft max-w-sm mx-auto">
                  It&apos;s in Bharath&apos;s inbox. You&apos;ll hear back soon.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCustomStatus("idle");
                    requestAnimationFrame(() => nameInputRef.current?.focus());
                  }}
                  className="mt-6 px-5 py-2.5 rounded-full border border-line bg-white text-sm font-medium text-ink hover:border-indigo/40 transition-colors cursor-pointer"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleCustomSubmit}
                className="space-y-5"
              >
                <h3 className="font-display text-2xl font-bold tracking-tight text-ink">Or send a message</h3>

                {customStatus === "error" && (
                  <p role="alert" className="p-4 rounded-2xl bg-saffron-wash text-ink text-sm flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-ink" aria-hidden="true" />
                    <span>Your message couldn&apos;t be sent. Email {personal.email} directly or use WhatsApp.</span>
                  </p>
                )}

                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium text-ink">Name</label>
                    <input
                      ref={nameInputRef}
                      id="name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={formData.name}
                      onChange={update("name")}
                      placeholder="Priya Raman"
                      className={field}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium text-ink">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={formData.email}
                      onChange={update("email")}
                      placeholder="priya@company.com"
                      className={field}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="subject" className="text-sm font-medium text-ink">
                    Subject <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    onChange={update("subject")}
                    placeholder="AI engineer role at Acme"
                    className={field}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="message" className="text-sm font-medium text-ink">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    value={formData.message}
                    onChange={update("message")}
                    placeholder="What you're building, the role, and a good time to talk."
                    className={`${field} resize-y custom-scrollbar`}
                  />
                </div>

                <MagneticButton
                  type="submit"
                  disabled={customStatus === "submitting"}
                  className="w-full min-h-[48px]"
                >
                  {customStatus === "submitting" ? "Sending…" : "Send message"}
                  <Send className="w-4 h-4" aria-hidden="true" />
                </MagneticButton>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

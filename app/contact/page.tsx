
"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "react-toastify";
import { motion } from "motion/react";
import { Mail, MapPin, Phone, Send, MessageCircle } from "lucide-react";
import contactSchema from "@/lib/validations/contactSchema";
import Link from "next/link";
type ContactFormData = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type ContactField = keyof ContactFormData;

type ContactFieldErrors = Partial<Record<ContactField, string>>;

const initialForm: ContactFormData = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function ContactPage() {
  const [formData, setFormData] = useState<ContactFormData>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const field = name as ContactField;

    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validation = contactSchema.safeParse(formData);

    if (!validation.success) {
      const errors: ContactFieldErrors = {};

      validation.error.issues.forEach((issue) => {
        const field = issue.path[0] as ContactField;

        if (field in initialForm) {
          errors[field] = issue.message;
        }
      });

      setFieldErrors(errors);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validation.data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setFieldErrors(result.fieldErrors || {});
        toast.error(result.message || "Unable to send your message.");
        return;
      }

      toast.success(result.message);
      setFormData(initialForm);
      setFieldErrors({});
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-16 pt-36 text-center">
        <div className="absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-orange-500/10 blur-[120px]" />

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto max-w-3xl"
        >
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.3em] text-orange-500">
            Get In Touch
          </p>

          <h1 className="text-4xl font-black sm:text-6xl">
            LET&apos;S <span className="text-orange-500">TALK.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-gray-400">
            Have questions about memberships, training programs, or your
            fitness journey? We&apos;re here to help.
          </p>
          <Link
  href="/"
  className="mt-8 inline-flex items-center gap-2 rounded-xl border border-orange-500/40 px-6 py-3 text-sm font-bold text-orange-500 transition hover:bg-orange-500 hover:text-black"
>
  ← Back to Home
</Link>
        </motion.div>
      </section>

      {/* Contact Section */}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 pb-24 lg:grid-cols-2">
        {/* Contact Information */}
        <div className="space-y-8">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-orange-500">
              Contact Us
            </p>

            <h2 className="text-3xl font-bold sm:text-4xl">
              We&apos;d Love To Hear From You.
            </h2>

            <p className="mt-4 leading-7 text-gray-400">
              Reach out to our team and let us help you take the next
              step towards your fitness goals.
            </p>
          </div>

          <div className="space-y-5">
            {[
              {
                icon: Mail,
                title: "Email Support",
                description: "Send us your questions through the contact form.",
              },
              {
                icon: Phone,
                title: "Personal Assistance",
                description: "Our team will get back to you regarding your inquiry.",
              },
              {
                icon: MapPin,
                title: "ZenGym",
                description: "Your fitness journey starts here.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                  <item.icon size={23} />
                </div>

                <div>
                  <h3 className="font-bold">{item.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-gray-400">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-3xl border border-white/10 bg-[#111111] p-6 sm:p-9">
          <div className="mb-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 text-black">
              <MessageCircle size={23} />
            </div>

            <h2 className="text-2xl font-bold">Send Us A Message</h2>
            <p className="mt-2 text-sm text-gray-400">
              Fill out the form and we&apos;ll get back to you.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {(
              [
                { name: "name", label: "Full Name", placeholder: "Enter your name" },
                { name: "email", label: "Email Address", placeholder: "Enter your email" },
                { name: "subject", label: "Subject", placeholder: "What is this about?" },
              ] as const
            ).map((field) => (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  {field.label}
                </label>

                <input
                  type={field.name === "email" ? "email" : "text"}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-orange-500"
                />

                {fieldErrors[field.name] && (
                  <p className="mt-2 text-sm text-red-400">
                    {fieldErrors[field.name]}
                  </p>
                )}
              </div>
            ))}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Your Message
              </label>

              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={5}
                placeholder="Write your message here..."
                className="w-full resize-none rounded-xl border border-white/10 bg-black px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-orange-500"
              />

              {fieldErrors.message && (
                <p className="mt-2 text-sm text-red-400">
                  {fieldErrors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-orange-500 px-6 py-4 font-bold text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Message"}
              {!loading && <Send size={18} />}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

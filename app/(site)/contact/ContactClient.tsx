
"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Instagram,
  Github,
  Mail,
  MessageCircle,
  Send,
  ArrowRight,
} from "lucide-react";
import {
  FaTiktok,
  FaFacebook,
  FaWhatsapp,
  FaLinkedin,
} from "react-icons/fa";

const PHONE_NUMBER = "6282134027993";

const EMAIL = "fertechtive@gmail.com";

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/fertechtive",
    icon: Instagram,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/ferdy.salsabilla.520",
    icon: FaFacebook,
  },
  {
    label: "WhatsApp",
    href: `https://wa.me/${PHONE_NUMBER}`,
    icon: FaWhatsapp,
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@fertechtive",
    icon: FaTiktok,
  },
  {
    label: "GitHub",
    href: "https://github.com/ferdy-s",
    icon: Github,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ferdy-salsabilla-171004252/",
    icon: FaLinkedin,
  },
  {
    label: "Email",
    href: `mailto:${EMAIL}`,
    icon: Mail,
  },
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const sendToWhatsApp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError("Lengkapi nama, email, dan pesan terlebih dahulu.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    setError("");

    const whatsappMessage = [
      "Halo, saya menghubungi Anda melalui website Fertechtive.",
      "",
      `Nama: ${trimmedName}`,
      `Email: ${trimmedEmail}`,
      "",
      "Pesan:",
      trimmedMessage,
    ].join("\n");

    const whatsappUrl = `https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(
      whatsappMessage
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#090909] text-white">
      {/* BACKGROUND DECORATION */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-white/[0.025] blur-[140px]" />
        <div className="absolute right-0 top-[35%] h-72 w-72 rounded-full bg-white/[0.015] blur-[120px]" />
      </div>

      {/* CONTENT */}
      <div className="relative mx-auto w-full max-w-[1600px] px-5 pb-20 pt-28 sm:px-8 sm:pt-32 lg:px-12 lg:pb-28 lg:pt-40 xl:px-16">

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* LEFT INFORMATION */}
          <div className="space-y-10 lg:col-span-5">
            {/* INTRO */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
                A little introduction
              </span>

              <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
                Terhubung dengan saya.
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/55">
                Saya Ferdy Salsabilla, seorang Full Stack Developer
                dengan ketertarikan pada teknologi, pengembangan
                perangkat lunak, dan desain digital.
              </p>

              <p className="mt-3 text-sm leading-7 text-white/55">
                Jika ada hal yang ingin didiskusikan, pertanyaan,
                ide, atau peluang kerja sama, silakan kirimkan pesan
                melalui formulir ini.
              </p>
            </div>

            {/* DIRECT CONTACT */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">
                Informasi Kontak
              </h2>

              <div className="mt-5 space-y-3">
                <a
                  href={`mailto:${EMAIL}`}
                  className="group flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-white/25 hover:bg-white/[0.045]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                      <Mail className="h-4 w-4 text-white/65" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-white/40">Email</p>
                      <p className="mt-1 truncate text-sm font-medium text-white/85">
                        {EMAIL}
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight className="h-4 w-4 shrink-0 text-white/35 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </a>

                <a
                  href={`https://wa.me/${PHONE_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-white/25 hover:bg-white/[0.045]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                      <FaWhatsapp className="h-4 w-4 text-white/65" />
                    </div>

                    <div>
                      <p className="text-xs text-white/40">WhatsApp</p>
                      <p className="mt-1 text-sm font-medium text-white/85">
                        +62 821-3402-7993
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight className="h-4 w-4 shrink-0 text-white/35 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </a>
              </div>
            </div>

            {/* SOCIAL MEDIA */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">
                Temukan Saya
              </h2>

              <p className="mt-3 max-w-md text-sm leading-6 text-white/45">
                Ikuti aktivitas, eksplorasi, dan karya terbaru
                melalui platform berikut.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="group inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.025] px-3.5 text-xs font-medium text-white/60 transition hover:border-white/30 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {social.label}
                      <ArrowUpRight className="h-3 w-3 opacity-35 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT CONTACT FORM */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-8 lg:p-10">
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
                    Contact Form
                  </span>

                  <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                    Kirim pesan
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-white/45">
                    Ceritakan apa yang ingin Anda diskusikan.
                  </p>
                </div>

                <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] sm:flex">
                  <MessageCircle className="h-5 w-5 text-white/65" />
                </div>
              </div>

              <form onSubmit={sendToWhatsApp} className="space-y-6">
                {/* NAME + EMAIL */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-name"
                      className="text-sm font-medium text-white/75"
                    >
                      Nama lengkap
                    </label>

                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value);
                        setError("");
                      }}
                      placeholder="Masukkan nama Anda"
                      required
                      maxLength={100}
                      className="h-12 w-full rounded-xl border border-white/10 bg-[#111111] px-4 text-sm text-white outline-none transition placeholder:text-white/25 hover:border-white/20 focus:border-white/40 focus:ring-2 focus:ring-white/10"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-email"
                      className="text-sm font-medium text-white/75"
                    >
                      Alamat email
                    </label>

                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setError("");
                      }}
                      placeholder="nama@email.com"
                      required
                      maxLength={254}
                      className="h-12 w-full rounded-xl border border-white/10 bg-[#111111] px-4 text-sm text-white outline-none transition placeholder:text-white/25 hover:border-white/20 focus:border-white/40 focus:ring-2 focus:ring-white/10"
                    />
                  </div>
                </div>

                {/* MESSAGE */}
                <div className="space-y-2">
                  <label
                    htmlFor="contact-message"
                    className="text-sm font-medium text-white/75"
                  >
                    Pesan
                  </label>

                  <textarea
                    id="contact-message"
                    rows={7}
                    value={message}
                    onChange={(event) => {
                      setMessage(event.target.value);
                      setError("");
                    }}
                    placeholder="Tuliskan pertanyaan, ide, atau hal yang ingin didiskusikan..."
                    required
                    maxLength={3000}
                    className="w-full resize-y rounded-xl border border-white/10 bg-[#111111] px-4 py-3.5 text-sm leading-7 text-white outline-none transition placeholder:text-white/25 hover:border-white/20 focus:border-white/40 focus:ring-2 focus:ring-white/10"
                  />

                  <div className="flex justify-end">
                    <span className="text-[11px] tabular-nums text-white/30">
                      {message.length}/3000
                    </span>
                  </div>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-400/20 bg-red-500/[0.07] px-4 py-3 text-sm text-red-300"
                  >
                    {error}
                  </div>
                )}

                {/* SUBMIT */}
                <button
                  type="submit"
                  className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-black transition hover:bg-white/85 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090909]"
                >
                  <Send className="h-4 w-4" />
                  Kirim melalui WhatsApp
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>

                <p className="text-center text-xs leading-6 text-white/35">
                  Pesan akan diteruskan ke WhatsApp untuk Anda
                  periksa dan kirim secara langsung.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

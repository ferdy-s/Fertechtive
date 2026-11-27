
"use client";

import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

import {
  Sparkles,
  Layers,
  Cpu,
  CheckCircle2,
  ArrowRight,
  Award,
  MessageCircleQuestion,
} from "lucide-react";

import {
  useId,
  useState,
  useEffect,
  useMemo,
  type ReactNode,
  type FormEvent,
} from "react";

import { useActionState } from "react";

import { createCvRequest } from "@/app/admin/cv/actions";

import Pendekatan from "@/components/about/Pendekatan";
import Kemampuan from "@/components/about/Kemampuan";
import Tools from "@/components/about/Tools";
import Bidang from "@/components/about/Bidang";
import Sertifikat from "@/components/about/Sertifikat";
import FAQ from "@/components/about/FAQ";

/* =========================================================
   ABOUT PAGE
========================================================= */

export default function AboutClient() {
  return (
    <main
      role="main"
      className="
        relative isolate overflow-hidden
        bg-[#090909] pb-28 pt-28
        text-white
        md:pb-10 md:pt-32
      "
    >
      {/* Background */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10
          bg-gradient-to-b from-[#101010] via-black to-black
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute -left-40 -top-40
          -z-10 h-[280px] w-[280px]
          rounded-full bg-white/[0.025] blur-3xl
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute -bottom-40 -right-40
          -z-10 h-[280px] w-[280px]
          rounded-full bg-white/[0.02] blur-3xl
        "
      />

      {/* Main Container */}
      <div
        className="
          mx-auto w-full max-w-[1440px]
          space-y-16 px-5 pb-2 pt-6
          sm:px-8
          md:space-y-20 md:pt-8
          lg:px-12 lg:pt-10
        "
      >
        {/* HERO SECTION */}
        <header className="grid items-center gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 xl:gap-16">
          {/* Hero Content */}
          <div className="order-1 min-w-0 max-w-none">
            <FadeIn
              as="p"
              className="
                text-[11px] font-semibold uppercase
                tracking-[0.24em] text-white/45
                sm:text-xs
              "
            >
              TENTANG · FERTECHTIVE
            </FadeIn>

            <FadeIn
              as="h1"
              delay={0.04}
              className="
                mt-4 max-w-2xl
                text-[clamp(2.15rem,6vw,4.25rem)]
                font-bold leading-[1.04]
                tracking-[-0.045em]
              "
            >
              Tentang <span className="text-white/55">Fertechtive</span>
            </FadeIn>

            <FadeIn
              as="div"
              delay={0.08}
              className="
                mt-5 max-w-xl space-y-4
                text-sm leading-7 text-white/65
                sm:text-base sm:leading-8
              "
            >
              <p>
                <strong className="font-semibold text-white">
                  Fertechtive
                </strong>{" "}
                adalah identitas personal dari{" "}
                <strong className="font-semibold text-white">
                  Ferdy Salsabilla
                </strong>
                , seorang Programmer dengan pengalaman lebih dari tiga
                tahun, sekaligus ruang untuk mendokumentasikan karya dan
                eksperimen di bidang Programming, UI/UX Design, Graphic
                Design, dan Digital Marketing.
              </p>
            </FadeIn>

            {/* Hero Actions */}
            <div
              className="
                fixed inset-x-0 bottom-0 z-40
                grid grid-cols-2
                border-t border-white/10
                bg-black/95
                pb-[env(safe-area-inset-bottom)]
                backdrop-blur-xl

                sm:static sm:mt-7 sm:flex sm:w-fit
                sm:gap-3 sm:border-0
                sm:bg-transparent sm:p-0
                sm:backdrop-blur-none
              "
            >
              <PrimaryLink href="/portfolio">
                Lihat Portfolio
              </PrimaryLink>

              <RequestCvButton />
            </div>
          </div>

          {/* Hero Image */}
          <FadeIn className="order-2 min-w-0">
            <figure
              className="
                relative aspect-[16/10] w-full
                overflow-hidden rounded-2xl
                bg-[#151515]
              "
            >
              <Image
                src="/cover_tetang_fertechtive.webp"
                alt="Ferdy Salsabilla — Fertechtive"
                fill
                priority
                sizes="
                  (max-width: 767px) 100vw,
                  (max-width: 1279px) 52vw,
                  880px
                "
                className="object-cover object-center"
              />

              <div
                aria-hidden="true"
                className="
                  pointer-events-none absolute inset-0
                  bg-gradient-to-t from-black/35
                  via-transparent to-black/10
                "
              />
            </figure>
          </FadeIn>
        </header>

        {/* PROFESSIONAL MODULES */}
        <section aria-label="Informasi profesional">
          <div className="mx-auto max-w-[1440px]">
            <ProfessionalModules />
          </div>
        </section>
      </div>
    </main>
  );
}

/* =========================================================
   PROFESSIONAL MODULES
========================================================= */

type ModuleItem = {
  id: string;
  title: string;
  icon: ReactNode;
};

const modules: ModuleItem[] = [
  {
    id: "approach",
    title: "Pendekatan",
    icon: <Sparkles className="h-5 w-5" />,
  },
  {
    id: "skills",
    title: "Kemampuan",
    icon: <Cpu className="h-5 w-5" />,
  },
  {
    id: "tools",
    title: "Tools",
    icon: <Layers className="h-5 w-5" />,
  },
  {
    id: "expertise",
    title: "Bidang",
    icon: <CheckCircle2 className="h-5 w-5" />,
  },
  {
    id: "certificates",
    title: "Sertifikat",
    icon: <Award className="h-5 w-5" />,
  },
  {
    id: "faq",
    title: "FAQ",
    icon: <MessageCircleQuestion className="h-5 w-5" />,
  },
];

function ProfessionalModules() {
  const [active, setActive] = useState("approach");

  return (
    <section
      className="
        grid w-full min-w-0 grid-cols-1
        gap-8 lg:grid-cols-[260px_minmax(0,1fr)]
        lg:gap-12
      "
    >
      {/* CATEGORY NAVIGATION */}
      <nav
        aria-label="Navigasi profesional"
        className="sticky top-20 z-30 h-fit w-full min-w-0 lg:top-28"
      >
        <div
          className="
            flex w-full min-w-0 max-w-full
            flex-nowrap items-center gap-2
            overflow-x-auto overflow-y-hidden
            overscroll-x-contain scroll-smooth pb-2
            [-ms-overflow-style:none]
            [scrollbar-width:none]
            [&::-webkit-scrollbar]:hidden

            lg:flex-col lg:items-stretch
            lg:overflow-visible lg:pb-0
          "
        >
          {modules.map((item) => {
            const isActive = active === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(item.id)}
                aria-label={item.title}
                aria-current={isActive ? "page" : undefined}
                className={`
                  group inline-flex h-12 w-auto shrink-0
                  items-center justify-center gap-2
                  whitespace-nowrap rounded-xl px-4
                  text-sm font-medium
                  transition-all duration-200

                  lg:h-auto lg:min-h-14 lg:w-full
                  lg:justify-start lg:gap-3
                  lg:px-5 lg:py-4

                  ${
                    isActive
                      ? "bg-white text-black"
                      : "bg-white/[0.04] text-white/55 hover:bg-white/[0.08] hover:text-white"
                  }
                `}
              >
                <span className="flex shrink-0 items-center justify-center">
                  {item.icon}
                </span>

                <span>{item.title}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* CATEGORY CONTENT */}
      <div
        className="
          w-full min-w-0 max-w-full
          space-y-10 lg:space-y-12
        "
      >
        {active === "approach" && <Pendekatan />}

        {active === "skills" && <Kemampuan />}

        {active === "tools" && <Tools />}

        {active === "expertise" && <Bidang />}

        {active === "certificates" && <Sertifikat />}

        {active === "faq" && <FAQ />}
      </div>
    </section>
  );
}

/* =========================================================
   FADE IN ANIMATION
========================================================= */

function FadeIn({
  as,
  className,
  children,
  delay = 0,
}: {
  as?: "div" | "p" | "h1";
  className?: string;
  children: ReactNode;
  delay?: number;
}) {
  const shouldReduce = useReducedMotion();

  const MotionTag =
    as === "p"
      ? motion.p
      : as === "h1"
        ? motion.h1
        : motion.div;

  return (
    <MotionTag
      initial={false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: shouldReduce ? 0 : 0.45,
        delay,
      }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}

/* =========================================================
   REQUEST CV BUTTON
========================================================= */

function RequestCvButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="
          inline-flex h-14 w-full
          items-center justify-center gap-2
          rounded-none border-0 border-l
          border-white/15 bg-[#151515]
          px-3 text-center text-sm
          font-semibold text-white
          transition hover:bg-[#222222]
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-inset
          focus-visible:ring-white/60

          sm:h-11 sm:w-auto sm:rounded-full
          sm:border sm:border-white/20
          sm:bg-transparent sm:px-6
          sm:hover:border-white/40
          sm:hover:bg-white/[0.06]
        "
      >
        Request CV

        <ArrowRight
          className="h-4 w-4"
          aria-hidden="true"
        />
      </button>

      {open && <CvModal onClose={() => setOpen(false)} />}
    </>
  );
}

/* =========================================================
   REQUEST CV MODAL
========================================================= */

function CvModal({ onClose }: { onClose: () => void }) {
  const id = useId();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const initialState: {
    ok: string | null;
    error: string | null;
  } = {
    ok: null,
    error: null,
  };

  const [state, formAction, pending] = useActionState(
    createCvRequest,
    initialState,
  );

  // Local CAPTCHA
  const openedAt = useMemo(() => Date.now(), []);

  const { a, b, op, answer } = useMemo(() => {
    const ops = ["+", "−"] as const;

    const a = Math.floor(6 + Math.random() * 7);
    const b = Math.floor(2 + Math.random() * 7);
    const op = ops[Math.random() > 0.5 ? 1 : 0];

    const answer = op === "+" ? a + b : a - b;

    return { a, b, op, answer };
  }, []);

  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaError, setCaptchaError] = useState<string | null>(null);

  useEffect(() => {
    if (state.ok) {
      const timeout = setTimeout(onClose, 1200);

      return () => clearTimeout(timeout);
    }
  }, [state.ok, onClose]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;

    const honeypot =
      (form.elements.namedItem("hp") as HTMLInputElement)?.value ?? "";

    const elapsed = Date.now() - openedAt;

    if (honeypot.trim() !== "") {
      event.preventDefault();
      setCaptchaError("Terjadi kesalahan. Silakan coba lagi.");
      return;
    }

    if (elapsed < 2500) {
      event.preventDefault();

      setCaptchaError(
        "Form terlalu cepat dikirim. Coba lagi dalam beberapa detik.",
      );

      return;
    }

    if (parseInt(captchaInput, 10) !== answer) {
      event.preventDefault();
      setCaptchaError("Jawaban captcha tidak sesuai.");
      return;
    }

    setCaptchaError(null);
  }

  if (!mounted) return null;

  return createPortal(
    <div
      className="
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-black/80 p-4
        backdrop-blur-sm
        sm:p-6
      "
    >
      {/* Backdrop */}
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        aria-label="Tutup modal"
      />

      {/* Modal Content */}
      <div
        role="dialog"
        aria-labelledby={`${id}-title`}
        aria-modal="true"
        className="
          relative z-10 flex
          max-h-[calc(100dvh-2rem)]
          w-full max-w-lg flex-col
          overflow-y-auto overscroll-contain
          rounded-2xl border border-white/10
          bg-[#111111] p-5 shadow-2xl
          sm:p-6
        "
      >
        <h3
          id={`${id}-title`}
          className="text-center text-xl font-semibold sm:text-2xl"
        >
          Request CV
        </h3>

        <form
          action={formAction}
          className="mt-5 space-y-4"
          noValidate
          onSubmit={handleSubmit}
        >
          {/* Honeypot */}
          <div className="sr-only" aria-hidden="true">
            <label>
              Jangan diisi

              <input
                name="hp"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </label>
          </div>

          {/* Time Trap */}
          <input
            type="hidden"
            name="openedAt"
            value={String(openedAt)}
          />

          <Field
            label="Nama Lengkap"
            name="fullName"
            required
          />

          <Field
            label="Email"
            name="email"
            type="email"
            required
          />

          <Field
            label="Perusahaan atau Organisasi (opsional)"
            name="company"
          />

          <TextareaField
            label="Pesan (opsional)"
            name="message"
          />

          {/* CAPTCHA */}
          <div className="grid gap-2">
            <label className="text-sm text-white/80">
              Verifikasi
            </label>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[auto_1fr]">
              <span
                className="
                  flex min-h-11 items-center justify-center
                  rounded-lg border border-white/15
                  bg-black/40 px-4 text-sm
                "
              >
                {a} {op} {b} = ?
              </span>

              <input
                inputMode="numeric"
                pattern="[0-9]*"
                name="captchaAnswer"
                value={captchaInput}
                onChange={(event) => setCaptchaInput(event.target.value)}
                className="
                  min-h-11 min-w-0 w-full
                  rounded-lg border border-white/15
                  bg-black/40 px-3 py-2
                  text-sm text-white outline-none
                  focus:border-white/40
                "
                aria-describedby={`${id}-capdesc`}
                required
              />

              <input
                type="hidden"
                name="captchaQuestion"
                value={`${a}${op}${b}`}
              />
            </div>

            <p
              id={`${id}-capdesc`}
              className="text-xs leading-relaxed text-white/50"
            >
              Jawab operasi di atas untuk mengirim permintaan.
            </p>

            {captchaError && (
              <p role="alert" className="text-sm text-white/70">
                {captchaError}
              </p>
            )}
          </div>

          {/* Form Actions */}
          <div
            className="
              flex flex-col-reverse gap-2 pt-2
              sm:flex-row sm:justify-end
            "
          >
            <button
              type="button"
              onClick={onClose}
              className="
                h-11 rounded-full border
                border-white/20 px-5
                text-sm text-white
                transition hover:bg-white/[0.06]
              "
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={pending}
              className="
                h-11 rounded-full bg-white
                px-6 text-sm font-semibold
                text-black transition
                hover:bg-white/90
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {pending ? "Mengirim..." : "Kirim Permintaan"}
            </button>
          </div>

          {state.error && (
            <p role="alert" className="text-sm text-white/70">
              {state.error}
            </p>
          )}

          {state.ok && (
            <p role="status" className="text-sm text-white/75">
              {state.ok}
            </p>
          )}
        </form>
      </div>
    </div>,
    document.body,
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

function Field({
  label,
  name,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="grid gap-1">
      <label
        htmlFor={name}
        className="text-sm text-white/80 md:text-[15px]"
      >
        {label}{" "}
        {required && <span className="text-white/60">*</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        required={required}
        className="
          rounded-lg border border-white/15
          bg-black/40 px-3 py-2
          text-sm outline-none
          focus:border-white/40
          md:text-[15px]
        "
      />
    </div>
  );
}

function TextareaField({
  label,
  name,
}: {
  label: string;
  name: string;
}) {
  return (
    <div className="grid gap-1">
      <label
        htmlFor={name}
        className="text-sm text-white/80 md:text-[15px]"
      >
        {label}
      </label>

      <textarea
        id={name}
        name={name}
        rows={3}
        className="
          rounded-lg border border-white/15
          bg-black/40 px-3 py-2
          text-sm outline-none
          focus:border-white/40
          md:text-[15px]
        "
      />
    </div>
  );
}

/* =========================================================
   PRIMARY LINK
========================================================= */

function PrimaryLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="
        inline-flex h-14 w-full
        items-center justify-center
        rounded-none border-0
        bg-white px-3
        text-center text-sm
        font-semibold text-black
        transition hover:bg-white/90

        sm:h-11 sm:w-auto
        sm:rounded-full sm:border
        sm:border-white sm:px-6
      "
    >
      {children}
    </Link>
  );
}

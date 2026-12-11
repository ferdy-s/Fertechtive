
"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

/* =========================================
   CAPTCHA TYPES
========================================= */

type CaptchaQuestion = {
  q: string;
  a: string;
  options: string[];
};

/* =========================================
   CAPTCHA QUESTION BANK
========================================= */

const QUESTION_BANK: CaptchaQuestion[] = [
  {
    q: "Ferdy Salsabilla merupakan lulusan universitas mana?",
    a: "Universitas Bina Sarana Informatika (UBSI)",
    options: [
      "Universitas Bina Sarana Informatika (UBSI)",
      "Universitas Indonesia (UI)",
      "Universitas Gunadarma",
      "Universitas Pamulang",
    ],
  },
  {
    q: "Apa program studi S1 yang ditempuh Ferdy?",
    a: "Sistem Informasi",
    options: [
      "Sistem Informasi",
      "Teknik Informatika",
      "Manajemen Informatika",
      "Teknik Komputer",
    ],
  },
  {
    q: "Apa jenjang pendidikan terakhir Ferdy?",
    a: "Sarjana (S1)",
    options: [
      "Sarjana (S1)",
      "Magister (S2)",
      "Diploma (D3)",
      "Doktor (S3)",
    ],
  },
  {
    q: "Apa jurusan SMK Ferdy?",
    a: "Rekayasa Perangkat Lunak",
    options: [
      "Rekayasa Perangkat Lunak",
      "Teknik Komputer dan Jaringan",
      "Multimedia",
      "Akuntansi",
    ],
  },
  {
    q: "Sertifikasi BNSP apa yang dimiliki Ferdy?",
    a: "Program Analyst",
    options: [
      "Program Analyst",
      "Network Administrator",
      "Digital Marketing",
      "Database Administrator",
    ],
  },
  {
    q: "Platform ERP apa yang mendapatkan sertifikasi proficiency Ferdy?",
    a: "Odoo",
    options: ["Odoo", "SAP", "Oracle", "Microsoft Dynamics"],
  },
  {
    q: "Apa nama personal branding digital Ferdy?",
    a: "Fertechtive",
    options: [
      "Fertechtive",
      "TechFerdy",
      "FerdyDigital",
      "DevSalsabilla",
    ],
  },
  {
    q: "Apa fokus utama pekerjaan pengembangan software Ferdy?",
    a: "Full Stack Developer",
    options: [
      "Full Stack Developer",
      "Network Engineer",
      "IT Support",
      "System Administrator",
    ],
  },
  {
    q: "Framework React-based apa yang digunakan Ferdy?",
    a: "Next.js",
    options: ["Next.js", "Django", "Laravel", "Ruby on Rails"],
  },
  {
    q: "Apa alamat website portfolio Ferdy?",
    a: "fertechtive.vercel.app",
    options: [
      "fertechtive.vercel.app",
      "ferdyportfolio.com",
      "ferdysalsabilla.id",
      "ferdydev.github.io",
    ],
  },
  {
    q: "Database relasional apa yang pernah digunakan Ferdy?",
    a: "PostgreSQL",
    options: [
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "Firebase Realtime Database",
    ],
  },
  {
    q: "Apa bahasa pemrograman backend yang digunakan Ferdy?",
    a: "Node.js dan PHP",
    options: [
      "Node.js dan PHP",
      "Swift dan Objective-C",
      "R dan MATLAB",
      "Dart dan Kotlin saja",
    ],
  },
];

/* =========================================
   UTILITIES
========================================= */

function shuffle<T>(array: T[]): T[] {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function generateCaptcha(): CaptchaQuestion {
  const question =
    QUESTION_BANK[
      Math.floor(Math.random() * QUESTION_BANK.length)
    ];

  return {
    ...question,
    options: shuffle(question.options),
  };
}

/* =========================================
   ICONS
========================================= */

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <path d="M12 14v3" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M5.6 9a7 7 0 0 1 11.8-2L20 12" />
      <path d="M18.4 15a7 7 0 0 1-11.8 2L4 12" />
    </svg>
  );
}

/* =========================================
   LOGIN PAGE
========================================= */

export default function LoginPage() {
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [captcha, setCaptcha] =
    useState<CaptchaQuestion | null>(null);

  const [answer, setAnswer] = useState("");

  const buildCaptcha = useCallback(() => {
    setCaptcha(generateCaptcha());
    setAnswer("");
  }, []);

  useEffect(() => {
    buildCaptcha();
  }, [buildCaptcha]);

  /* =========================================
     AUTHENTICATION
  ========================================= */

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!captcha || !answer) {
      setError("Silakan jawab CAPTCHA terlebih dahulu.");
      return;
    }

    if (answer !== captcha.a) {
      setError("Jawaban CAPTCHA salah. Silakan coba kembali.");
      buildCaptcha();
      return;
    }

    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        setError("Email atau kata sandi tidak valid.");
        setLoading(false);
        return;
      }

      if (result?.url) {
        window.location.assign(result.url);
      } else {
        setError("Autentikasi gagal. Silakan coba kembali.");
        setLoading(false);
      }
    } catch {
      setError("Terjadi kesalahan saat proses masuk.");
      setLoading(false);
    }
  };

  /* =========================================
     RENDER
  ========================================= */

  return (
    <main
      className="
        relative flex min-h-dvh w-full
        items-center justify-center
        overflow-x-hidden overflow-y-auto
        bg-white px-4 py-6 text-blue-950
        sm:px-6
        lg:h-dvh lg:min-h-0
        lg:overflow-hidden lg:px-8 lg:py-6
      "
    >
      {/* BACKGROUND DECORATION */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-blue-600/[0.07] blur-3xl" />

        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-blue-600/[0.05] blur-3xl" />
      </div>

      {/* MAIN CONTAINER */}
     
<div
  className="
    relative z-10 grid
    w-full max-w-[1280px]
    overflow-hidden rounded-2xl
    border border-blue-600/20 bg-white

    lg:h-[min(860px,calc(100dvh-64px))]
    lg:grid-cols-[0.95fr_1.05fr]
  "
>

        {/* =================================
            LEFT PANEL
        ================================= */}

        <section
          className="
            relative hidden flex-col justify-between
            overflow-hidden bg-blue-700
            p-10 text-white
            lg:flex xl:p-14
          "
        >
        {/* WHITE GRADIENT */}
<div
  aria-hidden="true"
  className="
    pointer-events-none absolute inset-0
    bg-gradient-to-br
    from-white/20 via-white/5 to-transparent
  "
/>

          <div
            aria-hidden="true"
            className="absolute -right-40 -top-32 h-96 w-96 rounded-full border border-white/10"
          />

          <div className="relative z-10">

            {/* INTRODUCTION */}
            <div className="mt-16 xl:mt-2">
              <div
                className="
                  mb-6 inline-flex items-center gap-2
                  rounded-full border border-white/30
                  bg-white/10 px-3.5 py-2
                  text-xs font-semibold text-white
                "
              >
                <span className="h-2 w-2 rounded-full bg-white" />
                Portal Administrasi
              </div>

              <h1
                className="
                  max-w-lg text-4xl font-bold
                  leading-tight tracking-tight
                  text-white xl:text-5xl
                "
              >
                Kelola Ekosistem Digital dalam Satu Platform.
              </h1>

              <p
                className="
                  mt-6 max-w-lg text-sm leading-8
                  text-white/85 xl:text-base
                "
              >
                Halaman ini merupakan akses khusus administrator
                untuk mengelola dashboard Fertechtive. Kelola
                proyek digital, konten website, dan operasional
                platform melalui satu lingkungan administrasi
                yang terpusat.
              </p>
            </div>

            {/* FEATURES */}
            
<div className="mt-12 space-y-6 xl:mt-14">
  {[
    {
      title: "Manajemen Terpusat",
      description: "Kelola aset digital dan konten website.",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-5 w-5"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      title: "Keamanan Terintegrasi",
      description: "Lindungi akses melalui verifikasi keamanan.",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-5 w-5"
        >
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
    {
      title: "Pengelolaan Konten",
      description: "Atur informasi, halaman, dan publikasi website.",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-5 w-5"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8M8 17h8" />
        </svg>
      ),
    },
    {
      title: "Analisis dan Monitoring",
      description: "Pantau performa dan aktivitas platform digital.",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-5 w-5"
        >
          <path d="M3 3v18h18" />
          <path d="m7 14 4-4 4 3 6-7" />
          <path d="M17 6h4v4" />
        </svg>
      ),
    },
  ].map((feature) => (
    <div
      key={feature.title}
      className="flex items-center gap-4"
    >
      <div
        className="
          flex h-11 w-11 shrink-0
          items-center justify-center
          rounded-xl border border-white/30
          bg-white/10 text-white
        "
      >
        {feature.icon}
      </div>

      <div>
        <p className="text-sm font-bold text-white">
          {feature.title}
        </p>

        <p className="mt-1 text-xs leading-5 text-white/75">
          {feature.description}
        </p>
      </div>
    </div>
  ))}
</div>

          </div>

          {/* LEFT FOOTER */}
          <div
            className="
              relative z-10 flex items-center
              justify-between border-t border-white/30
              pt-6
            "
          >
            <div>
              <p className="text-xs font-bold tracking-[0.15em] text-white">
                FERTECHTIVE ADMINISTRATION
              </p>

              <p className="mt-2 text-sm text-white/80">
                Akses aman. Pengelolaan terpercaya.
              </p>
            </div>

            <span className="text-xs text-white/75">
              Versi 1.0
            </span>
          </div>
        </section>

        {/* =================================
            RIGHT PANEL
        ================================= */}

<section
  className="
    flex min-w-0 flex-col justify-center
    bg-white p-6 sm:p-10
    lg:px-12 lg:py-8
    xl:px-16
  "
>
  {/* =====================================
      AUTHENTICATION HEADER
  ===================================== */}

  <div className="mb-8 text-center">
    <div
      className="
        mx-auto mb-5 flex h-14 w-14
        items-center justify-center
        rounded-xl border border-blue-600/20
        bg-blue-50 text-blue-700
      "
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <path d="M3 21h18" />
        <path d="M5 21V7l7-4 7 4v14" />
        <path d="M9 21v-5h6v5" />
        <path d="M9 10h.01M15 10h.01" />
        <path d="m10 13 1.5 1.5L15 11" />
      </svg>
    </div>

    <h2
      className="
        text-3xl font-bold tracking-tight
        text-blue-950 xl:text-4xl
      "
    >
      Login Administrator
    </h2>

    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-blue-800/65">
      Masuk untuk mengelola platform Fertechtive.
    </p>
  </div>

  {/* =====================================
      LOGIN FORM
  ===================================== */}

  <form onSubmit={onSubmit} className="space-y-5">

    {/* EMAIL */}
    <div>
      <label
        htmlFor="email"
        className="mb-2 block text-sm font-semibold text-blue-950"
      >
        Alamat Email
      </label>

      <input
        id="email"
        type="email"
        autoComplete="username"
        autoFocus
        required
        placeholder="nama@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="
          h-12 w-full rounded-lg
          border border-blue-600/25
          bg-white px-4 text-sm text-blue-950
          outline-none transition-colors
          placeholder:text-blue-800/35
          hover:border-blue-600/50
          focus:border-blue-600
          focus:ring-2 focus:ring-blue-600/10
        "
      />
    </div>

    {/* PASSWORD */}
    <div>
      <label
        htmlFor="password"
        className="mb-2 block text-sm font-semibold text-blue-950"
      >
        Kata Sandi
      </label>

      <div className="relative">
        <input
          id="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          required
          placeholder="Masukkan kata sandi"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="
            h-12 w-full rounded-lg
            border border-blue-600/25
            bg-white px-4 pr-24 text-sm text-blue-950
            outline-none transition-colors
            placeholder:text-blue-800/35
            hover:border-blue-600/50
            focus:border-blue-600
            focus:ring-2 focus:ring-blue-600/10
          "
        />

        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
          className="
            absolute right-3 top-1/2
            -translate-y-1/2 rounded-md
            px-2 py-1 text-xs font-semibold
            text-blue-700 transition-colors
            hover:bg-blue-50
          "
        >
          {showPassword ? "Sembunyikan" : "Lihat"}
        </button>
      </div>
    </div>

    {/* =====================================
        SECURITY VERIFICATION
    ===================================== */}

    <div className="overflow-hidden rounded-xl border border-blue-600/25 bg-white">

      {/* CAPTCHA HEADER */}
      <div className="flex items-center justify-between gap-3 bg-blue-700 px-4 py-3.5 sm:px-5">
        <div>
          <p className="text-sm font-bold text-white">
            Verifikasi Keamanan
          </p>

          <p className="mt-1 text-xs leading-5 text-white/80">
            Selesaikan verifikasi sebelum masuk.
          </p>
        </div>

        <div
          className="
            flex h-10 w-10 shrink-0 items-center
            justify-center rounded-lg
            bg-white/15 text-white
          "
        >
          <ShieldIcon />
        </div>
      </div>

      {/* CAPTCHA CONTENT */}
      <div className="p-4 sm:p-5">

        {/* QUESTION */}
        <div>
          <p className="mb-4 text-sm font-bold leading-6 text-blue-950">
            {captcha?.q ?? "Memuat pertanyaan..."}
          </p>

          {/* ANSWER OPTIONS */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {captcha?.options.map((option, index) => (
              <label
                key={`${option}-${index}`}
                className={`
                  flex min-w-0 cursor-pointer
                  items-start gap-3 rounded-lg
                  border px-3 py-3 text-sm
                  transition-colors
                  ${
                    answer === option
                      ? "border-blue-600 bg-blue-50"
                      : "border-blue-600/20 bg-white hover:border-blue-600/60 hover:bg-blue-50/50"
                  }
                `}
              >
                <input
                  type="radio"
                  name="captcha"
                  value={option}
                  checked={answer === option}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="
                    mt-0.5 h-4 w-4 shrink-0
                    accent-blue-600
                  "
                />

                <span className="break-words leading-5 text-blue-950">
                  {option}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* CAPTCHA FOOTER */}
        <div className="
          mt-4 flex flex-wrap items-center
          justify-between gap-3
          border-t border-blue-600/15 pt-3
        ">
          <p className="text-xs text-blue-800/60">
            Pilih satu jawaban yang benar.
          </p>

          <button
            type="button"
            onClick={() => {
              setError(null);
              buildCaptcha();
            }}
            className="
              inline-flex shrink-0 items-center gap-2
              text-xs font-semibold text-blue-700
              transition-colors hover:text-blue-900
            "
          >
            <RefreshIcon />
            Pertanyaan Baru
          </button>
        </div>
      </div>
    </div>

    {/* =====================================
        ERROR MESSAGE
    ===================================== */}

    {error && (
      <div
        role="alert"
        aria-live="assertive"
        className="
          rounded-lg border border-blue-600/25
          bg-blue-50 px-4 py-3
          text-sm font-medium text-blue-800
        "
      >
        {error}
      </div>
    )}

    {/* =====================================
        SUBMIT BUTTON
    ===================================== */}

    <button
      type="submit"
      disabled={loading || !captcha}
      className="
        flex h-12 w-full items-center
        justify-center gap-2 rounded-lg
        bg-blue-700 px-4
        text-sm font-bold text-white
        transition-colors hover:bg-blue-800
        focus:outline-none focus:ring-2
        focus:ring-blue-600 focus:ring-offset-2
        disabled:cursor-not-allowed
        disabled:opacity-60
      "
    >
      {loading ? (
        <>
          <svg
            className="h-4 w-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeWidth="3"
              opacity=".3"
            />
            <path
              d="M21 12a9 9 0 0 0-9-9"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          Memproses Autentikasi...
        </>
      ) : (
        <>
          Masuk ke Dashboard

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
        </>
      )}
    </button>
  </form>

  {/* =====================================
      FOOTER
  ===================================== */}

  <div
    className="
      mt-7 flex flex-wrap items-center
      justify-between gap-3
      border-t border-blue-600/15 pt-5
    "
  >
    <p className="text-xs text-blue-800/55">
      © {new Date().getFullYear()} Fertechtive.
    </p>

    <div className="flex items-center gap-2 text-xs font-medium text-blue-700">
      <ShieldIcon />
      Akses Administrasi Aman
    </div>
  </div>
</section>

      </div>
    </main>
  );
}

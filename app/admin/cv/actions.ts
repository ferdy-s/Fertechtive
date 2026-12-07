
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type CvFormState = {
  ok: string | null;
  error: string | null;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createCvRequest(
  _prev: CvFormState,
  formData: FormData
): Promise<CvFormState> {
  const fullName = getString(formData, "fullName");
  const email = getString(formData, "email").toLowerCase();
  const company = getString(formData, "company");
  const message = getString(formData, "message");
  const honeypot = getString(formData, "hp");

  if (honeypot) {
    return { ok: null, error: "Permintaan tidak dapat diproses." };
  }

  if (!fullName || !email) {
    return { ok: null, error: "Nama dan email wajib diisi." };
  }

  if (fullName.length < 2 || fullName.length > 100) {
    return { ok: null, error: "Nama harus terdiri dari 2–100 karakter." };
  }

  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return { ok: null, error: "Format email tidak valid." };
  }

  if (company.length > 150) {
    return { ok: null, error: "Nama perusahaan maksimal 150 karakter." };
  }

  if (message.length > 2000) {
    return { ok: null, error: "Pesan maksimal 2.000 karakter." };
  }

  const token = crypto.randomUUID();

  try {
    await prisma.cvRequest.create({
      data: {
        email,
        source: "about",
        company: company || null,
        fullName,
        message: message || null,
        token,
        verified: false,
      },
    });

    revalidatePath("/admin/cv");

    return {
      ok: "Permintaan kamu sudah terekam. Cek email jika diminta verifikasi.",
      error: null,
    };
  } catch (error) {
    console.error("[createCvRequest]", error);

    return {
      ok: null,
      error: "Terjadi kesalahan saat menyimpan permintaan. Silakan coba lagi.",
    };
  }
}

export async function toggleVerify(id: string, verified: boolean) {
  await prisma.cvRequest.update({
    where: { id },
    data: { verified },
  });

  revalidatePath("/admin/cv");
}

export async function approve(id: string) {
  await prisma.cvRequest.update({
    where: { id },
    data: { verified: true },
  });

  revalidatePath("/admin/cv");
}

export async function remove(id: string) {
  await prisma.cvRequest.delete({
    where: { id },
  });

  revalidatePath("/admin/cv");
}

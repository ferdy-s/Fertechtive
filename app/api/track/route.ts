
import { prisma } from "@/lib/prisma";

type TrackPayload = {
  type?: string;
  slug?: string;
};

type ViewEventDelegate = {
  create: (args: {
    data: {
      type: string;
      slug: string;
    };
  }) => Promise<unknown>;
};

type PrismaWithOptionalViewEvent = typeof prisma & {
  viewEvent?: ViewEventDelegate;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as TrackPayload;
    const { type, slug } = body;

    if (!type || !slug) {
      return new Response("Bad request", { status: 400 });
    }

    // Jika model ViewEvent belum tersedia, tracking tidak dijalankan.
    const client = prisma as PrismaWithOptionalViewEvent;

    if (client.viewEvent?.create) {
      await client.viewEvent.create({
        data: { type, slug },
      });
    }

    return new Response("ok");
  } catch {
    // Tracking tidak boleh mengganggu pengalaman pengguna.
    return new Response("ok");
  }
}

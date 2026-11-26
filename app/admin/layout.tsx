
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";

import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";

export const metadata: Metadata = {
  title: {
    default: "Admin | Fertechtive",
    template: "%s | Fertechtive Admin",
  },
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login?callbackUrl=/admin");
  }

  const user = {
    name: session.user.name ?? "Admin",
    email: session.user.email ?? "",
    avatar: session.user.image ?? null,
  };

  return (
    <div
  id="admin-theme-root"
  className="light min-h-screen bg-background text-foreground"
>
      <SidebarProvider defaultOpen={true}>
  <AppSidebar
    user={user}
    variant="inset"
    collapsible="icon"
  />

  <SidebarInset className="min-w-0">
    <SiteHeader />

    <main className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      {children}
    </main>
  </SidebarInset>
</SidebarProvider>
    </div>
  );
}


"use client";

import { Menu } from "lucide-react";

export default function MobileMenuButton() {
  const openSidebar = () => {
    document.dispatchEvent(
      new CustomEvent("open-admin-sidebar")
    );
  };

  return (
    <button
      type="button"
      onClick={openSidebar}
      aria-label="Open navigation"
      aria-controls="admin-sidebar"
      className="
        inline-flex h-10 w-10 items-center justify-center
        rounded-xl border border-zinc-200 bg-white
        text-zinc-700 transition-colors
        hover:bg-zinc-100
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
        dark:border-zinc-800 dark:bg-zinc-900
        dark:text-zinc-200 dark:hover:bg-zinc-800
        lg:hidden
      "
    >
      <Menu size={20} />
    </button>
  );
}

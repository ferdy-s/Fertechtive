
"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Theme = "light" | "dark" | "system";

const STORAGE_KEY = "fertechtive-theme";
const ADMIN_THEME_ID = "admin-theme-root";

function getAdminRoot(): HTMLElement | null {
  return document.getElementById(ADMIN_THEME_ID);
}

function applyTheme(theme: Theme) {
  const adminRoot = document.getElementById("admin-theme-root");

  if (!adminRoot) return;

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  adminRoot.classList.toggle("dark", isDark);
  adminRoot.classList.toggle("light", !isDark);

  adminRoot.style.colorScheme = isDark ? "dark" : "light";
}

function getSavedTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (
    saved === "light" ||
    saved === "dark" ||
    saved === "system"
  ) {
    return saved;
  }

  return "light";
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  // Load saved preference
  useEffect(() => {
    const savedTheme = getSavedTheme();

    setTheme(savedTheme);
    setMounted(true);
  }, []);

  // Apply theme only to Admin container
  useEffect(() => {
    if (!mounted) return;

    applyTheme(theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme, mounted]);

  // Listen to operating system theme changes
  useEffect(() => {
    if (!mounted || theme !== "system") return;

    const media = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const handleSystemChange = () => {
      applyTheme("system");
    };

    media.addEventListener("change", handleSystemChange);

    return () => {
      media.removeEventListener("change", handleSystemChange);
    };
  }, [theme, mounted]);

  function changeTheme(nextTheme: Theme) {
    setTheme(nextTheme);
  }

  const Icon =
    theme === "dark"
      ? Moon
      : theme === "system"
        ? Monitor
        : Sun;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label="Pilih tema"
          title="Pilih tema"
        >
          <Icon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => changeTheme("light")}
          className="cursor-pointer"
        >
          <Sun className="mr-2 h-4 w-4" />
          Light
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => changeTheme("dark")}
          className="cursor-pointer"
        >
          <Moon className="mr-2 h-4 w-4" />
          Dark
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => changeTheme("system")}
          className="cursor-pointer"
        >
          <Monitor className="mr-2 h-4 w-4" />
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

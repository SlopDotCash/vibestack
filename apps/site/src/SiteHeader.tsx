import { Button, cn, focusRing } from "@repo/ui";
import { GITHUB_URL, type ThemeChoice } from "./studioData.ts";

function VibestackLogo({ className }: { readonly className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden
      className={cn("size-7 flex-none", className)}
    >
      <path d="M3 5H7L16 14L25 5H29L16 18Z" className="fill-primary" />
      <path
        d="M3.5 11.5H7L16 20.5L25 11.5H28.5L16 24Z"
        className="fill-primary opacity-70"
      />
      <path
        d="M4 18H7.5L16 26.5L24.5 18H28L16 30Z"
        className="fill-primary opacity-40"
      />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current">
      <path d="M8 0.2A7.8 7.8 0 0 0 5.53 15.4c.39.07.53-.17.53-.38v-1.33c-2.17.47-2.63-1.05-2.63-1.05-.36-.9-.87-1.14-.87-1.14-.7-.48.05-.47.05-.47.78.05 1.19.8 1.19.8.7 1.19 1.82.85 2.27.65.07-.5.27-.85.5-1.04-1.73-.2-3.56-.87-3.56-3.86 0-.85.3-1.55.8-2.1-.08-.2-.35-.99.08-2.06 0 0 .66-.21 2.15.8a7.44 7.44 0 0 1 3.92 0c1.49-1.01 2.14-.8 2.14-.8.43 1.07.16 1.86.08 2.06.5.55.8 1.25.8 2.1 0 3-1.83 3.66-3.57 3.85.28.24.53.72.53 1.45v2.15c0 .21.14.46.54.38A7.8 7.8 0 0 0 8 0.2Z" />
    </svg>
  );
}

function StarMark() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className="size-3.5 fill-none stroke-current"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 1.8l1.85 3.75 4.15.6-3 2.92.71 4.13L8 11.25 4.29 13.2 5 9.07 2 6.15l4.15-.6L8 1.8Z" />
    </svg>
  );
}

function ThemeMarks() {
  return (
    <>
      <svg
        viewBox="0 0 16 16"
        aria-hidden
        className="hidden size-4 fill-none stroke-current dark:block"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 5.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6ZM8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1" />
      </svg>
      <svg
        viewBox="0 0 16 16"
        aria-hidden
        className="size-4 fill-none stroke-current dark:hidden"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12.8 9.8A5.2 5.2 0 0 1 6.2 3.2a5.2 5.2 0 1 0 6.6 6.6Z" />
      </svg>
    </>
  );
}

const THEME_KEY = "vibestack-theme";

function toggleTheme() {
  const root = document.documentElement;
  const dark =
    root.classList.contains("dark") ||
    (!root.classList.contains("light") && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const next: ThemeChoice = dark ? "light" : "dark";
  root.classList.toggle("dark", next === "dark");
  root.classList.toggle("light", next === "light");
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    return;
  }
}

export function SiteHeader({ inDocs = false }: { readonly inDocs?: boolean }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-6">
      <a href="/" aria-label="Vibestack home" className={cn(focusRing, "flex items-center gap-2.5 rounded-md")}>
        <VibestackLogo />
        <span className="text-base font-semibold tracking-tight text-foreground">vibestack</span>
      </a>

      <div className="flex items-center gap-2">
        <Button
          size="icon"
          variant="ghost"
          className="size-9"
          aria-label="Switch between light and dark theme"
          onClick={toggleTheme}
        >
          <ThemeMarks />
        </Button>
        <Button size="sm" variant={inDocs ? "secondary" : "ghost"} asChild>
          <a href="/docs" aria-current={inDocs ? "page" : undefined}>
            Docs
          </a>
        </Button>
        <Button size="sm" variant="outline" asChild>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="Star Vibestack on GitHub">
            <GitHubMark />
            <StarMark />
            <span className="hidden sm:inline">Star on GitHub</span>
          </a>
        </Button>
      </div>
    </header>
  );
}

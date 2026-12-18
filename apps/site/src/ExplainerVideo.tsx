import { cn, focusRing } from "@repo/ui";

export function ExplainerVideo() {
  return (
    <video
      controls
      playsInline
      preload="none"
      poster="/explainer.jpg"
      aria-label="Vibestack explained in three minutes"
      className={cn(focusRing, "aspect-video w-full rounded-xl border border-border bg-card shadow-lg")}
    >
      <source src="/explainer.mp4" type="video/mp4" />
      <track kind="captions" src="/explainer.vtt" srcLang="en" label="English" />
    </video>
  );
}

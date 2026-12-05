try {
  const theme = globalThis.localStorage.getItem("vibestack-theme");
  if (theme === "dark" || theme === "light") globalThis.document.documentElement.classList.add(theme);
} catch {
  void 0;
}

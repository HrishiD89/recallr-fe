const STORAGE_KEY = "recallr_theme";

// Dark is the default; index.html applies the stored choice before first paint.
export function isDarkTheme() {
  return document.documentElement.classList.contains("dark");
}

export function setDarkTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
  } catch {
    // Ignore storage errors
  }
}

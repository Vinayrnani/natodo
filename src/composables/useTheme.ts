import { ref } from 'vue';

type Theme = 'light' | 'dark' | 'amoled';

const theme = ref<Theme>('light');

export function useTheme() {
  function setTheme(newTheme: Theme) {
    theme.value = newTheme;
    localStorage.setItem('natodo-theme', newTheme);
    applyTheme(newTheme);
  }

  function applyTheme(t: Theme) {
    const root = document.documentElement;
    root.classList.remove('light', 'dark', 'amoled');
    root.classList.add(t);

    // Update meta theme-color
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const colors = { light: '#ffffff', dark: '#1f2937', amoled: '#000000' };
      meta.setAttribute('content', colors[t]);
    }
  }

  function loadTheme() {
    const saved = localStorage.getItem('natodo-theme') as Theme | null;
    if (saved) {
      setTheme(saved);
    } else {
      // Check system preference
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setTheme('dark');
      } else {
        setTheme('light');
      }
    }
  }

  function cycleTheme() {
    const themes: Theme[] = ['light', 'dark', 'amoled'];
    const currentIndex = themes.indexOf(theme.value);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  }

  return { theme, setTheme, loadTheme, cycleTheme };
}

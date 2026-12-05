import { Injectable, signal } from '@angular/core';

type Theme = 'light' | 'dark';

const THEME_KEY = 'hms-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>(localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light');

  toggle(): void {
    const next = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    localStorage.setItem(THEME_KEY, next);
  }
}

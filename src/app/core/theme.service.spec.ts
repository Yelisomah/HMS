import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.removeItem('hms-theme');
    TestBed.configureTestingModule({ providers: [ThemeService] });
  });

  afterEach(() => localStorage.removeItem('hms-theme'));

  it('restores the saved theme and persists toggles', () => {
    localStorage.setItem('hms-theme', 'dark');
    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('dark');
    service.toggle();
    expect(service.theme()).toBe('light');
    expect(localStorage.getItem('hms-theme')).toBe('light');
  });
});

import { Component, EventEmitter, inject, Output } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../Auth/auth.service';
import { ThemeService } from '../../core/theme.service';

@Component({
  imports: [RouterLink],
  selector: 'app-topbar',
  templateUrl: './topbar.html',
})
export class Topbar {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly theme = inject(ThemeService);
  readonly user = this.auth.user;
  @Output() menuToggle = new EventEmitter<void>();

  get label(): string {
    const u = this.user();
    return u?.name || u?.staffNumber || u?.username || '';
  }

  get initials(): string {
    const initials = this.label
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('');
    return initials.toUpperCase() || '?';
  }

  signOut(): void {
    this.auth.logout().subscribe(() => void this.router.navigateByUrl('/login'));
  }
}

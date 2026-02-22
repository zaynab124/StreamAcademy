import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../auth/services/auth.service';
import { CommonModule } from '@angular/common'; // Ensure CommonModule is imported

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule, RouterLinkActive],
  template: `
    <header class="stream-header">
      <div class="logo">
        StreamAcademy
      </div>

      <nav class="nav-links">
        <a *ngIf="isAuthenticated" routerLink="/course" routerLinkActive="active">
          Naviguer
        </a>

        <a *ngIf="isAuthenticated" routerLink="/playlist" routerLinkActive="active">
          Liste de lecture
        </a>

        <a *ngIf="isAuthenticated" routerLink="/user/profile" routerLinkActive="active">
          Profil
        </a>

        <a *ngIf="isAdmin" routerLink="/user/management" routerLinkActive="active">
          Admin
        </a>
      </nav>

      <div class="nav-actions">
        <a *ngIf="!isAuthenticated" routerLink="/v1/auth/login">Se connecter</a>
        <a *ngIf="!isAuthenticated" routerLink="/v1/auth/register" class="register-btn">
          Authentifier
        </a>

        <button *ngIf="isAuthenticated" (click)="logout()" class="logout-btn">
          Deconnexion
        </button>
      </div>
    </header>
  `,
  styles: [`
:host {
  font-family: 'Poppins', sans-serif;
}

/* HEADER BASE */
.stream-header {
  position: sticky;
  top: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.8rem 2rem;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgb(0, 0, 0);
  color: white;
}

/* LOGO */
.logo {
  font-size: 1.4rem;
  font-weight: 700;
  color: #ff0000;
  cursor: pointer;
}

/* NAV LINKS */
.nav-links {
  display: flex;
  gap: 1.5rem;
}

.nav-links a {
  color: #ff0000;
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  position: relative;
  transition: 0.2s;
}

.nav-links a:hover {
  color: white;
}

.nav-links a.active {
  color: #ff0000;
}

/* Underline effect */
.nav-links a::after {
  content: '';
  position: absolute;
  bottom: -6px;
  left: 0;
  width: 0;
  height: 2px;
  background: #ff0000;
  transition: 0.3s;
}

.nav-links a:hover::after,
.nav-links a.active::after {
  width: 100%;
}

/* ACTION BUTTONS */
.nav-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-actions a {
  color: #ff0000;
  text-decoration: none;
  font-size: 0.9rem;
}

.nav-actions a:hover {
  color: white;
}

/* REGISTER BUTTON */
.register-btn {
  padding: 0.4rem 1rem;
  border-radius: 6px;
  background: linear-gradient(90deg, #ff0303, #000000);
  color: white !important;
  font-weight: 600;
}

/* LOGOUT BUTTON */
.logout-btn {
  padding: 0.4rem 1rem;
  border-radius: 6px;
  border: 1px solid #ef4444;
  background: transparent;
  color: #ef4444;
  font-size: 0.9rem;
  cursor: pointer;
  transition: 0.2s;
}

.logout-btn:hover {
  background: #ef4444;
  color: white;
}

/* MOBILE RESPONSIVE */
@media (max-width: 768px) {
  .nav-links {
    display: none; /* hide menu on mobile (you can add hamburger menu later) */
  }
}
`]
})
export class HeaderComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  // Using signals if your Angular version supports them, or standard getters
  get isAuthenticated(): boolean {
    // Assuming authService has a method/property for this
    return this.authService.isAuthenticated;
  }

  get isAdmin(): boolean {
    // Assuming authService has a method/property for this
    return this.authService.hasRole('admin');
  }

  // You might want to include teacher-only or teacher/admin combined conditions.
  get isTeacherOrAdmin(): boolean {
    // Assuming authService has a method/property like this, or implement logic:
    // return this.authService.hasRole('teacher') || this.authService.hasRole('admin');
    // Or if hasRole accepts an array:
    return this.authService.hasRole(['teacher', 'admin']);
  }

  logout() {
    // Assuming authService has a logout method
    this.authService.logout();
    // Optionally, navigate to the login page after logout.
    this.router.navigate(['/v1/auth/login']);
  }
}

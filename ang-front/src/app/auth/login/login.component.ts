import { Component, inject, ViewChild, ElementRef } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  selector: 'app-login',
  template: `
    <div class="login-wrapper">
      <div class="branding">
        <h1>Apprendre. Évoluer. Exceller.</h1>
        <p>Accédez à des cours premium et commencez à construire votre avenir dès aujourd'hui.</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" #loginForm>
        <h2>Bon retour parmi nous</h2>

        @if (form.errors?.['loginFailed']) {
          <div class="form-error">
            {{ form.errors?.['loginFailed'] }}
          </div>
        }

        <div class="form-group">
          <label>Email</label>
          <input
            type="email"
            formControlName="email"
            [class.invalid]="form.controls.email.invalid && form.controls.email.touched"
            placeholder="Entrer votre mail"
          />
          @if (form.controls.email.touched && form.controls.email.errors?.['required']) {
            <span class="error">Email obligatoire</span>
          }
          @if (form.controls.email.touched && form.controls.email.errors?.['email']) {
            <span class="error">Format invalide</span>
          }
        </div>

        <div class="form-group">
          <label>Mot de passe</label>
          <input
            type="password"
            formControlName="password"
            [class.invalid]="form.controls.password.invalid && form.controls.password.touched"
            placeholder="Entrer votre mot de passe"
          />
          @if (form.controls.password.touched && form.controls.password.errors?.['required']) {
            <span class="error">Mot de passe obligatoire</span>
          }
        </div>

        <button type="submit" [disabled]="form.invalid || isLoggingIn">
          {{ isLoggingIn ? 'Connexion en cours...' : 'Se connecter' }}
        </button>

        <a routerLink="/v1/auth/forgot-password" class="forgot">
          Mot de passe oublié ?
        </a>

        <a routerLink="/v1/auth/register" class="register">
          Créer un compte
        </a>
      </form>
    </div>
  `,
  styles: [`
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  :host {
    display: block;
    font-family: 'Inter', sans-serif;
  }

  .login-wrapper {
    display: flex;
    min-height: 100vh;
  }

  /* LEFT SIDE */
  .branding {
    flex: 1;
    background: linear-gradient(135deg, #b00020, #ff1744);
    color: white;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 4rem;
  }

  .branding h1 {
    font-size: 3rem;
    font-weight: 700;
    margin-bottom: 1rem;
  }

  .branding p {
    font-size: 1.1rem;
    opacity: 0.9;
  }

  /* RIGHT SIDE */
  form {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 4rem;
    max-width: 500px;
    margin: auto;
  }

  h2 {
    font-size: 2rem;
    margin-bottom: 2rem;
    font-weight: 700;
    color: #1c1d1f;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    margin-bottom: 1.5rem;
  }

  label {
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  input {
    padding: 0.9rem;
    border-radius: 8px;
    border: 1px solid #d1d7dc;
    font-size: 0.95rem;
    transition: all 0.2s ease;
  }

  input:focus {
    outline: none;
    border-color: #b00020;
    box-shadow: 0 0 0 3px rgba(176,0,32,0.15);
  }

  input.invalid {
    border-color: #ff1744;
    background: rgba(255,23,68,0.05);
  }

  .error {
    color: #ff1744;
    font-size: 0.8rem;
    margin-top: 0.3rem;
  }

  button {
    background: #b00020;
    color: white;
    padding: 1rem;
    border-radius: 8px;
    border: none;
    font-weight: 600;
    cursor: pointer;
    transition: 0.2s ease;
  }

  button:hover:not(:disabled) {
    background: #8e001a;
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(176,0,32,0.3);
  }

  button:disabled {
    background: #ccc;
    cursor: not-allowed;
  }

  .forgot,
  .register {
    margin-top: 1rem;
    text-align: center;
    color: #b00020;
    text-decoration: none;
    font-weight: 500;
  }

  .forgot:hover,
  .register:hover {
    text-decoration: underline;
  }

  .form-error {
    background: rgba(255,23,68,0.1);
    color: #b00020;
    padding: 0.8rem;
    border-radius: 8px;
    margin-bottom: 1rem;
    text-align: center;
  }

  /* MOBILE */
  @media (max-width: 900px) {
    .login-wrapper {
      flex-direction: column;
    }

    .branding {
      text-align: center;
      padding: 2rem;
    }

    form {
      padding: 2rem;
    }
  }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  @ViewChild('loginForm') loginFormElement!: ElementRef<HTMLFormElement>;

  form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  isLoggingIn = false;

  onSubmit(): void {
    this.form.markAllAsTouched();
    this.form.setErrors(null);

    if (this.form.valid && !this.isLoggingIn) {
      this.isLoggingIn = true;

      this.authService.login(this.form.getRawValue()).subscribe({
        next: () => {
          setTimeout(() => {
            this.router.navigate(['/course']);
          }, 600);
          this.isLoggingIn = false;
        },
        error: (err: any) => {
          const errorMessage =
            err?.error?.message || 'Email ou mot de passe invalide';
          this.form.setErrors({ loginFailed: errorMessage });
          this.isLoggingIn = false;
        },
      });
    }
  }
}
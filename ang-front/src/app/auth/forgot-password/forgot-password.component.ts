// forgot-password.component.ts
import { Component, inject, ViewChild, ElementRef } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AuthService } from '../services/auth.service'; // Assuming this path is correct
import { Router, RouterLink } from '@angular/router';
import { NgIf, CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  selector: 'app-forgot-password',
  template: `
    <style>
      /* Import a nice font - Poppins from Google Fonts */
      /* Import Poppins */
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

/* ===== BACKGROUND NETFLIX ===== */
:host {
  font-family: 'Poppins', sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 2rem;
  color: white;

  /* Netflix dark gradient */
  background: radial-gradient(circle at top, #2b0000 0%, #000000 70%);
}

/* ===== CARD FORM NETFLIX GLASS ===== */
form {
  width: 100%;
  max-width: 450px;
  padding: 3rem;
  background: rgba(0, 0, 0, 0.85);
  border-radius: 14px;
  border: 1px solid rgba(225, 6, 0, 0.4);
  box-shadow: 0 0 40px rgba(225, 6, 0, 0.6);
  backdrop-filter: blur(12px);
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* ===== TITLE ===== */
h2 {
  color: #e50914; /* Netflix red */
  font-size: 2.3rem;
  font-weight: 700;
}

/* ===== MESSAGES ===== */
.form-error {
  color: #ff4d4d;
  background: rgba(255, 0, 0, 0.1);
  border: 1px solid rgba(255, 0, 0, 0.3);
  padding: 1rem;
  border-radius: 8px;
}

.success-message {
  color: #ffffff;
  background: rgba(229, 9, 20, 0.15);
  border: 1px solid rgba(229, 9, 20, 0.4);
  padding: 1rem;
  border-radius: 8px;
}

/* ===== LABELS ===== */
label {
  font-weight: 600;
  color: #ffffff;
}

/* ===== INPUTS DARK ===== */
input {
  width: 100%;
  padding: 0.9rem 1.2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  font-size: 1rem;
  background: #111;
  color: white;
  transition: 0.2s;
}

input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

input:focus {
  outline: none;
  border-color: #e50914;
  box-shadow: 0 0 12px rgba(229, 9, 20, 0.7);
}

/* Invalid input */
input.invalid {
  border-color: #ff0000;
  background: rgba(255, 0, 0, 0.05);
}

/* Error text */
.error {
  color: #ff4d4d;
  font-size: 0.85rem;
}

/* ===== BUTTON NETFLIX ===== */
button[type='submit'] {
  width: 100%;
  padding: 1rem;
  background: linear-gradient(135deg, #e50914, #b00710);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 0 25px rgba(229, 9, 20, 0.6);
  transition: 0.2s;
}

button[type='submit']:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 0 40px rgba(229, 9, 20, 1);
}

button[type='submit']:disabled {
  background: rgba(229, 9, 20, 0.3);
  cursor: not-allowed;
}

/* ===== LINK ===== */
.back-to-login-link {
  margin-top: 2rem;
  color: #e50914;
  font-weight: 600;
}

.back-to-login-link:hover {
  color: #ff1c1c;
  text-decoration: underline;
}

/* ===== ANIMATIONS ===== */
form.processing {
  animation: glow 1.5s infinite;
}

@keyframes glow {
  0% { box-shadow: 0 0 25px rgba(229, 9, 20, 0.4); }
  50% { box-shadow: 0 0 50px rgba(229, 9, 20, 1); }
  100% { box-shadow: 0 0 25px rgba(229, 9, 20, 0.4); }
}

form.error-shake {
  animation: shake 0.5s;
}

@keyframes shake {
  10%, 90% { transform: translateX(-2px); }
  20%, 80% { transform: translateX(4px); }
  30%, 50%, 70% { transform: translateX(-4px); }
  40%, 60% { transform: translateX(4px); }
}

      /* --- Responsive adjustments --- */
      @media (max-width: 500px) {
        :host {
          padding: 1rem;
        }
        form {
          padding: 2rem 1.5rem;
          border-radius: 10px;
          gap: 1.2rem;
        }
        h2 {
          font-size: 2rem;
          margin-bottom: 1.2rem;
        }
        .form-error,
        .success-message {
          padding: 0.8rem;
          margin-bottom: 1rem;
          font-size: 0.9rem;
          border-radius: 6px;
          border-width: 1px;
        }
        .form-group {
          gap: 0.4rem;
        }
        label {
          font-size: 0.9rem;
        }
        input {
          padding: 0.8rem 1rem;
          font-size: 0.95rem;
          border-radius: 6px;
          border-width: 1px;
        }
        input:focus {
          box-shadow: 0 0 0 0.15rem rgba(56, 102, 65, 0.15);
        }
        input.invalid {
          box-shadow: 0 0 0 0.15rem rgba(188, 71, 73, 0.08);
          border-width: 1px;
        }
        .error {
          font-size: 0.8rem;
          margin-top: 0.2rem;
          font-weight: normal;
        }
        button[type='submit'] {
          padding: 0.9rem 1.5rem;
          font-size: 1rem;
          border-radius: 6px;
          margin-top: 1.5rem;
        }
        button[type='submit']:hover:not(:disabled) {
          box-shadow: 0 4px 15px rgba(56, 102, 65, 0.35);
        }
        button[type='submit']:active:not(:disabled) {
          box-shadow: 0 1px 6px rgba(56, 102, 65, 0.35);
        }

        .back-to-login-link {
          margin-top: 1.5rem;
          font-size: 0.95rem;
          font-weight: 500;
        }
      }
    </style>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" #forgotFormElement>
      <h2>mot de passe oublié</h2>

      @if (successMessage) {
      <div class="success-message">
        {{ successMessage }}
      </div>
      } @if (form.errors?.['requestFailed']) {
      <p class="form-error">{{ form.errors?.['requestFailed'] }}</p>
      }

      <!-- Only show the form if no success message is displayed -->
      @if (!successMessage) {
      <div class="form-group">
        <label for="email">Email</label>
        <input
          id="email"
          type="email"
          formControlName="email"
          [class.invalid]="
            form.controls.email.invalid && form.controls.email.touched
          "
          autocomplete="email"
        />
        @if (form.controls.email.touched &&
        form.controls.email.errors?.['required']) {
        <p class="error">Email obligatoire</p>
        } @if (form.controls.email.touched &&
        form.controls.email.errors?.['email']) {
        <p class="error">entrer une adresse mail valide </p>
        }
      </div>

      <button
        type="submit"
        class="btn btn-primary btn-full-width"
        [disabled]="form.invalid || isSubmitting"
      >
        {{ isSubmitting ? 'Sending...' : 'envoie le lien de reinisialisation ' }}
      </button>
      }

      <a
        routerLink="/v1/auth/login"
        class="back-to-login-link"
        [queryParams]="{}"
      >
        retour
      </a>
    </form>
  `,
})
export class ForgotPasswordComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  // Renamed to match template variable
  @ViewChild('forgotFormElement')
  forgotFormElement!: ElementRef<HTMLFormElement>;

  form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  isSubmitting = false;
  successMessage = '';

  onSubmit(): void {
    // Clear previous errors and mark fields
    this.form.markAllAsTouched();
    this.form.setErrors(null); // Clear form-level errors
    this.successMessage = ''; // Clear previous success message on new submit attempt

    // Remove previous animation classes
    this.forgotFormElement?.nativeElement?.classList.remove(
      'processing',
      'error-shake'
    );

    // Do not proceed if the form is invalid or already submitting
    if (this.form.invalid || this.isSubmitting) {
      if (this.form.invalid && !this.isSubmitting) {
        // Trigger shake animation if form is invalid on button click
        this.forgotFormElement?.nativeElement?.classList.add('error-shake');
        setTimeout(() => {
          this.forgotFormElement?.nativeElement?.classList.remove(
            'error-shake'
          );
        }, 500); // Match shake animation duration
      }
      return; // Stop execution if invalid or submitting
    }

    this.isSubmitting = true;
    // Add processing class for animation
    this.forgotFormElement?.nativeElement?.classList.add('processing');

    const email = this.form.value.email!;

    this.authService.forgotPassword(email).subscribe({
      next: () => {
        console.log('Forgot password request successful');
        this.isSubmitting = false;
        this.forgotFormElement?.nativeElement?.classList.remove('processing');
        // Don't add success class animation here either, just show message
        this.successMessage =
          "Si un compte existe, nous avons envoyé un lien de réinitialisation de mot de passe à votre adresse e-mail.";
        // Optionally clear the email field on success
        // this.form.reset();
      },
      error: (err: any) => {
        // Use 'any' for now or define a specific error type
        console.error('Forgot password request failed', err);
        this.isSubmitting = false;
        this.forgotFormElement?.nativeElement?.classList.remove('processing');

        // Add error class for shake animation
        this.forgotFormElement?.nativeElement?.classList.add('error-shake');
        setTimeout(() => {
          this.forgotFormElement?.nativeElement?.classList.remove(
            'error-shake'
          );
        }, 500); // Match shake animation duration

        // Handle error message
        this.form.setErrors({
          requestFailed:
            err.error?.message ||
            'Failed to send reset link. Please try again.',
        });
      },
    });
  }
}
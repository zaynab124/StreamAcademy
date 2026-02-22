import {
  Component,
  inject,
  OnInit,
  ViewChild,
  ElementRef,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  selector: 'app-register',
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" #registerForm>
      <h2>Créer un compte!</h2>

      @if (form.errors?.['registrationFailed']) {
      <p class="form-error">{{ form.errors?.['registrationFailed'] }}</p>
      }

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
        @if (form.controls.email.touched) { @if
        (form.controls.email.errors?.['required']) {
        <p class="error">Email is required</p>
        } @if (form.controls.email.errors?.['email']) {
        <p class="error">Enter une adresse mail valide</p>
        } }
      </div>

      <div class="form-group">
        <label for="password">Mot de passe</label>
        <input
          id="password"
          type="password"
          formControlName="password"
          [class.invalid]="
            form.controls.password.invalid && form.controls.password.touched
          "
          autocomplete="new-password"
        />
        @if (form.controls.password.touched) { @if
        (form.controls.password.errors?.['required']) {
        <p class="error">Password is required</p>
        } @if (form.controls.password.errors?.['minlength']) {
        <p class="error">Password must be at least 6 characters</p>
        } }
      </div>

      <div class="form-group">
        <label for="role">Role</label>
        <select
          id="role"
          formControlName="role"
          [class.invalid]="
            form.controls.role.invalid && form.controls.role.touched
          "
        >
          <option value="student">Etudiant</option>
          <option value="teacher">Professeur</option>
          <option value="admin">Administrateur</option>
        </select>
        @if (form.controls.role.touched &&
        form.controls.role.errors?.['required']) {
        <p class="error">Role est obligatoire</p>
        }
      </div>

      @if (requiresBranch) {
      <div class="form-group">
        <label for="branch_id">Promotion</label>
        <input
          id="branch_id"
          type="number"
          formControlName="branch_id"
          [class.invalid]="
            form.controls.branch_id.invalid && form.controls.branch_id.touched
          "
        />
        @if (form.controls.branch_id.touched &&
        form.controls.branch_id.errors?.['required']) {
        <p class="error">Promotion est obligatoire</p>
        }
      </div>
      }

      <button
        type="submit"
        class="btn btn-primary btn-full-width"
        [disabled]="form.invalid || isRegistering"
      >
        {{ isRegistering ? 'Registering...' : 'Authentifier' }}
      </button>

      <a routerLink="/v1/auth/login" class="login-link"
        >Vous avez deja un compte? Se connecter</a
      >
    </form>
  `,
  styles: [
  `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

  :host {
    font-family: 'Poppins', sans-serif;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background: linear-gradient(135deg, #000000, #120000, #2b0000);
    padding: 2rem;
    box-sizing: border-box;
    color: white;
  }

  form {
    width: 100%;
    max-width: 450px;
    padding: 3rem;
    background: #0b0b0b;
    border-radius: 14px;
    box-shadow: 0 0 30px rgba(255, 0, 0, 0.4);
    border: 1px solid rgba(255, 0, 0, 0.25);
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    transition: 0.3s;
  }

  h2 {
    color: #ff1a1a;
    font-size: 2.3rem;
    font-weight: 700;
  }

  /* ERROR MESSAGE */
  .form-error {
    color: #ff4d4d;
    background: rgba(255, 0, 0, 0.1);
    border: 1px solid rgba(255, 0, 0, 0.3);
    padding: 1rem;
    border-radius: 8px;
  }

  .form-group {
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  label {
    font-weight: 600;
    color: #ff4d4d;
  }

  input,
  select {
    width: 100%;
    padding: 0.9rem 1.2rem;
    background: #111;
    border: 1px solid rgba(255, 0, 0, 0.3);
    border-radius: 8px;
    font-size: 1rem;
    color: white;
    transition: 0.2s;
  }

  input::placeholder {
    color: rgba(255, 255, 255, 0.4);
  }

  select {
    appearance: none;
    background-image: url('data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3e%3cpath fill=%27none%27 stroke=%27%23ff1a1a%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%272%27 d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e');
    background-repeat: no-repeat;
    background-position: right 1rem center;
    background-size: 12px;
    padding-right: 2.5rem;
  }

  input:focus,
  select:focus {
    outline: none;
    border-color: #ff1a1a;
    box-shadow: 0 0 0 0.2rem rgba(255, 0, 0, 0.3);
  }

  input.invalid,
  select.invalid {
    border-color: red;
    background: rgba(255, 0, 0, 0.05);
  }

  .error {
    color: #ff4d4d;
    font-size: 0.85rem;
  }

  /* BUTTON */
  button[type='submit'] {
    width: 100%;
    padding: 1rem;
    background: #ff1a1a;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 1.1rem;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 0 15px rgba(255, 0, 0, 0.6);
    transition: 0.2s;
  }

  button[type='submit']:hover:not(:disabled) {
    background: #cc0000;
    transform: translateY(-2px);
  }

  button[type='submit']:disabled {
    background: rgba(255, 0, 0, 0.3);
    color: rgba(255, 255, 255, 0.6);
    cursor: not-allowed;
  }

  /* LOGIN LINK */
  .login-link {
    margin-top: 1.5rem;
    color: #ff4d4d;
    font-weight: 600;
    text-decoration: none;
  }

  .login-link:hover {
    color: #ff1a1a;
    text-decoration: underline;
  }

  /* ANIMATIONS */
  form.processing {
    animation: pulse 1.5s infinite;
  }

  @keyframes pulse {
    0% { box-shadow: 0 0 20px rgba(255,0,0,0.3); }
    50% { box-shadow: 0 0 35px rgba(255,0,0,0.7); }
    100% { box-shadow: 0 0 20px rgba(255,0,0,0.3); }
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

  /* Responsive */
  @media (max-width: 500px) {
    form {
      padding: 2rem 1.5rem;
    }

    h2 {
      font-size: 2rem;
    }
  }
`],
})
export class RegisterComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  @ViewChild('registerForm') registerFormElement!: ElementRef<HTMLFormElement>;

  form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    role: new FormControl('student', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    branch_id: new FormControl<number | null>(null),
  });

  isRegistering = false;

  get requiresBranch() {
    const role = this.form.controls.role.value;
    return ['student', 'teacher'].includes(role);
  }

  ngOnInit() {
    // Add validator to branch_id initially if role is 'student' or 'teacher'
    if (this.form.controls.branch_id && this.requiresBranch) {
      this.form.controls.branch_id.addValidators(Validators.required);
      this.form.controls.branch_id.updateValueAndValidity();
    }

    // Subscribe to value changes to dynamically update validators
    this.form.controls.role.valueChanges.subscribe((role) => {
      const branchIdControl = this.form.controls.branch_id;
      if (!branchIdControl) return;

      if (['student', 'teacher'].includes(role)) {
        if (!branchIdControl.hasValidator(Validators.required)) {
          branchIdControl.addValidators(Validators.required);
        }
      } else {
        branchIdControl.clearValidators();
        branchIdControl.patchValue(null);
      }
      branchIdControl.updateValueAndValidity();
      console.log(`Role changed to ${role}, branch_id validators updated.`);
    });
  }

  onSubmit() {
    this.form.markAllAsTouched();
    this.form.setErrors(null);

    this.registerFormElement.nativeElement.classList.remove(
      'processing',
      'success',
      'error-shake'
    );

    if (this.form.valid && !this.isRegistering) {
      this.isRegistering = true;
      this.registerFormElement.nativeElement.classList.add('processing');

      console.log('Form is valid, attempting registration...');
      const formData = this.form.getRawValue();

      const registrationData: any = {
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };

      if (
        this.requiresBranch &&
        formData.branch_id !== null &&
        formData.branch_id !== undefined
      ) {
        registrationData.branch_id = formData.branch_id;
      }

      this.authService.register(registrationData).subscribe({
        next: () => {
          console.log('Registration successful, navigating to login...');
          this.registerFormElement.nativeElement.classList.remove('processing');
          this.registerFormElement.nativeElement.classList.add('success');

          setTimeout(() => {
            this.router.navigate(['/v1/auth/login']);
          }, 800);

          this.isRegistering = false;
        },
        error: (err) => {
          console.error('Registration failed (error callback reached):', err);
          this.registerFormElement.nativeElement.classList.remove('processing');
          this.registerFormElement.nativeElement.classList.add('error-shake');

          const errorMessage =
            err?.error?.message || 'Registration failed. Please try again.';
          this.form.setErrors({ registrationFailed: errorMessage });

          this.isRegistering = false;

          setTimeout(() => {
            this.registerFormElement.nativeElement.classList.remove(
              'error-shake'
            );
          }, 500);
        },
      });
    } else if (this.form.invalid && !this.isRegistering) {
      this.registerFormElement.nativeElement.classList.add('error-shake');
      setTimeout(() => {
        this.registerFormElement.nativeElement.classList.remove('error-shake');
      }, 500);
    }
  }
}

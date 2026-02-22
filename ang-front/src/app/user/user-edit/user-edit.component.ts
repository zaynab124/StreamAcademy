import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UserService } from '../services/user.service';
import { AuthService } from '../../auth/services/auth.service';
import { NgIf, CommonModule } from '@angular/common';
import { UserUpdateDto } from '../user.model';
import { User } from '../user.model';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, RouterLink, CommonModule],
  template: `
    <div class="container page-container">
      <div *ngIf="user; else loading">
        <h2 class="dashboard-title">Modifier l'utilisateur : {{ user.name }}</h2>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="name">Nom :</label>
            <input
              id="name"
              type="text"
              formControlName="name"
              autocomplete="name"
            />
            <div
              *ngIf="
                form.controls.name.invalid &&
                (form.controls.name.dirty || form.controls.name.touched)
              "
              class="validation-error"
            >
              <span *ngIf="form.controls.name.errors?.['required']"
                >Le nom est requis.</span
              >
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email :</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              autocomplete="email"
            />
            <div
              *ngIf="
                form.controls.email.invalid &&
                (form.controls.email.dirty || form.controls.email.touched)
              "
              class="validation-error"
            >
              <span *ngIf="form.controls.email.errors?.['required']"
                >L'email est requis.</span
              >
              <span *ngIf="form.controls.email.errors?.['email']"
                >Format d'email invalide.</span
              >
            </div>
          </div>

          <div class="form-group" *ngIf="authService.hasRole('admin')">
            <label for="role">Rôle :</label>
            <select id="role" formControlName="role">
              <option value="student">Étudiant</option>
              <option value="teacher">Enseignant</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>

          <div class="form-group" *ngIf="authService.hasRole('admin')">
            <label for="branch_id">ID de l'agence :</label>
            <input id="branch_id" type="number" formControlName="branch_id" />
          </div>

          <div class="actions">
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="
                form.invalid || form.pristine || userService.loading()
              "
            >
              Enregistrer les modifications
            </button>
            <a [routerLink]="['/admin/users']" class="btn btn-link">Annuler</a>
          </div>
        </form>
      </div>

      <ng-template #loading>
        <p *ngIf="userService.loading()" class="alert alert-info">
          <span class="spinner"></span> Chargement de l'utilisateur...
        </p>
        <p *ngIf="userService.error()" class="alert alert-danger">
          <span class="icon-warning">!</span> {{ userService.error() }}
        </p>
      </ng-template>
    </div>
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
      padding: 2rem;
      background: radial-gradient(circle at top, #1a0000, #000000 60%);
      color: #ffffff;
      box-sizing: border-box;
    }

    .page-container {
      max-width: 600px;
      width: 100%;
      background-color: rgba(20, 20, 20, 0.95);
      padding: 2.5rem;
      border-radius: 12px;
      border: 1px solid rgba(229, 9, 20, 0.3);
      box-shadow: 0 0 40px rgba(229, 9, 20, 0.15);
    }

    .dashboard-title {
      color: #e50914;
      margin-top: 0;
      margin-bottom: 2rem;
      font-size: 2rem;
      font-weight: 700;
      text-align: left;
      border-bottom: 1px solid rgba(229, 9, 20, 0.4);
      padding-bottom: 1rem;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    label {
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #ffffff;
      font-size: 0.95rem;
    }

    input[type='text'],
    input[type='email'],
    input[type='number'],
    select {
      padding: 0.9rem 1.2rem;
      border-radius: 6px;
      border: 1px solid rgba(229, 9, 20, 0.4);
      background-color: #111111;
      color: #ffffff;
      font-size: 1rem;
      transition: 0.3s;
      width: 100%;
      box-sizing: border-box;
    }

    input:focus,
    select:focus {
      outline: none;
      border-color: #e50914;
      box-shadow: 0 0 10px rgba(229, 9, 20, 0.6);
    }

    select {
      appearance: none;
      background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23e50914' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3e%3c/svg%3e");
      background-repeat: no-repeat;
      background-position: right 1rem center;
      background-size: 12px;
      padding-right: 2.5rem;
    }

    input:disabled,
    select:disabled {
      background-color: #1a1a1a;
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn {
      padding: 0.9rem 1.5rem;
      border-radius: 6px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      transition: 0.3s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .btn-primary {
      background-color: #e50914;
      color: #ffffff;
      border: none;
      box-shadow: 0 4px 15px rgba(229, 9, 20, 0.4);
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #b20710;
      box-shadow: 0 6px 20px rgba(229, 9, 20, 0.6);
      transform: translateY(-2px);
    }

    .btn-link {
      background: transparent;
      color: #ffffff;
      border: 1px solid rgba(229, 9, 20, 0.5);
    }

    .btn-link:hover {
      background-color: rgba(229, 9, 20, 0.1);
      border-color: #e50914;
    }

    button:disabled {
      background-color: rgba(229, 9, 20, 0.3);
      cursor: not-allowed;
      box-shadow: none;
      transform: none;
    }

    .actions {
      margin-top: 2rem;
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .alert {
      padding: 1rem 1.2rem;
      border-radius: 6px;
      font-size: 0.95rem;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.8rem;
    }

    .alert-info {
      background-color: rgba(229, 9, 20, 0.1);
      border: 1px solid rgba(229, 9, 20, 0.3);
      color: #ffffff;
    }

    .alert-danger {
      background-color: rgba(229, 9, 20, 0.2);
      border: 1px solid #e50914;
      color: #ffffff;
    }

    .validation-error {
      color: #ff4c4c;
      font-size: 0.85rem;
      margin-top: 0.4rem;
    }

    .spinner {
      border: 4px solid rgba(255, 255, 255, 0.2);
      border-top: 4px solid #e50914;
      border-radius: 50%;
      width: 22px;
      height: 22px;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    @media (max-width: 500px) {
      .page-container {
        padding: 2rem 1.5rem;
      }

      .dashboard-title {
        font-size: 1.6rem;
      }
    }
  `],
})
export class UserEditComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  userService = inject(UserService);
  authService = inject(AuthService);
  user?: User;

  form = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    role: new FormControl('' as 'student' | 'teacher' | 'admin', [
      Validators.required,
    ]),
    branch_id: new FormControl<number | null>(null),
  });

  ngOnInit() {
    const userId = Number(this.route.snapshot.paramMap.get('id'));
    if (isNaN(userId)) {
      console.error('ID utilisateur invalide depuis la route.');
      this.router.navigate(['/admin/users']);
      return;
    }

    this.userService.getUser(userId).subscribe({
      next: (user) => {
        this.user = user;
        this.form.patchValue({
          name: user.name,
          email: user.email,
          role: user.role,
          branch_id: user.branch_id ?? null,
        });
        this.form.markAsPristine();

        if (!this.authService.hasRole('admin')) {
          this.form.controls.role.disable();
          this.form.controls.branch_id.disable();
        }
      },
      error: (err) => {
        console.error('Échec du chargement de l\'utilisateur :', err);
        alert(
          'Échec du chargement de l\'utilisateur : ' +
            (err.message || 'Une erreur inconnue est survenue.')
        );
        this.router.navigate(['/admin/users']);
      },
    });
  }

  onSubmit() {
    this.form.markAllAsTouched();

    const formValues = this.form.getRawValue();

    if (this.form.valid && this.user && !this.userService.loading()) {
      const updates: UserUpdateDto = {
        name: formValues.name!,
        email: formValues.email!,
        ...(this.authService.hasRole('admin') && {
          role: formValues.role as 'admin' | 'student' | 'teacher',
          branch_id: formValues.branch_id ?? undefined,
        }),
      };

      if (!this.form.dirty) {
        alert('Aucune modification à enregistrer.');
        return;
      }

      this.userService.updateUser(this.user.id, updates).subscribe({
        next: () => {
          console.log('Utilisateur mis à jour avec succès.');
          alert('Utilisateur mis à jour avec succès !');
          this.router.navigate(['/admin/users']);
        },
        error: (err) => {
          console.error('Échec de la mise à jour :', err);
          alert(
            'Échec de la mise à jour : ' +
              (err.error?.message ||
                err.message ||
                'Une erreur inconnue est survenue.')
          );
        },
      });
    } else if (this.form.invalid) {
      alert('Veuillez corriger les erreurs de validation avant de soumettre.');
    }
  }

  get isSaving() {
    return this.userService.loading();
  }
}
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf, CommonModule } from '@angular/common'; // Ensure CommonModule is included
import { PlaylistService } from '../services/playlist.service';

@Component({
  selector: 'app-playlist-create',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf, CommonModule],
  template: `
    <div class="container page-container">
      <h2 class="dashboard-title">Créer une nouvelle playlist</h2>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label for="name">Nom de la playlist :</label>
          <input id="name" formControlName="name" autocomplete="off" />
          <div
            *ngIf="
              form.controls['name'].invalid &&
              (form.controls['name'].dirty || form.controls['name'].touched)
            "
            class="validation-error"
          >
            Le nom est requis.
          </div>
        </div>

        <div class="form-group form-group-checkbox">
          <input
            type="checkbox"
            id="is_public"
            formControlName="is_public"
            class="styled-checkbox"
          />
          <label for="is_public" class="styled-checkbox-label">Playlist publique</label>
        </div>

        <div class="actions">
          <button
            type="submit"
            class="btn btn-primary"
            [disabled]="form.invalid || playlistService.loading()"
          >
            Créer la playlist
          </button>
          <a routerLink="/playlist" class="btn btn-link">Annuler</a>
        </div>
      </form>

      <div *ngIf="playlistService.loading()" class="alert alert-info">
        <span class="spinner"></span> Création de la playlist en cours...
      </div>
      <div
        *ngIf="playlistService.error() as createError"
        class="alert alert-danger"
      >
        <span class="icon-warning">!</span> Erreur : {{ createError }}
      </div>
    </div>
  `,
  styles: [`
    :host {
      font-family: 'Poppins', sans-serif;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      padding: 2rem;
      background-color: #141414; /* noir */
      color: #fff; /* texte blanc */
      min-height: 100vh;
      box-sizing: border-box;
    }

    .page-container {
      max-width: 500px;
      width: 100%;
      background-color: #1e1e1e; /* gris très foncé pour le card */
      padding: 2.5rem;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
      margin: 0 auto;
    }

    .dashboard-title {
      color: #E50914; /* rouge Netflix */
      margin-top: 0;
      margin-bottom: 1.8rem;
      font-size: 2rem;
      font-weight: 600;
      border-bottom: 2px solid rgba(229,9,20,0.2);
      padding-bottom: 1.2rem;
      text-align: left;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-group-checkbox {
      flex-direction: row;
      align-items: center;
      gap: 0.8rem;
      padding-top: 0.5rem;
    }

    label, .styled-checkbox-label {
      color: #fff;
      font-size: 0.95rem;
    }

    input[type='text'] {
      padding: 0.8rem 1.2rem;
      border: 1px solid #555;
      border-radius: 8px;
      font-size: 1rem;
      color: #fff;
      background-color: #2a2a2a;
      transition: border-color 0.2s, box-shadow 0.2s;
    }

    input[type='text']:focus {
      border-color: #E50914;
      box-shadow: 0 0 0 0.2rem rgba(229,9,20,0.3);
      outline: none;
    }

    .styled-checkbox {
      position: absolute;
      opacity: 0;
      width: 1.5em;
      height: 1.5em;
      cursor: pointer;
    }

    .styled-checkbox-label::before {
      content: '';
      display: inline-block;
      width: 1.2em;
      height: 1.2em;
      border: 2px solid #555;
      border-radius: 4px;
      background-color: #2a2a2a;
      margin-right: 0.5rem;
      vertical-align: middle;
    }

    input.styled-checkbox:checked + .styled-checkbox-label::before {
      background-color: #E50914;
      border-color: #E50914;
      content: url('data:image/svg+xml,%3Csvg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg"%3E%3Cpath d="M9.55 18.35L4.35 13.15L5.75 11.75L9.55 15.55L18.25 6.85L19.65 8.25L9.55 18.35Z"/%3E%3C/svg%3E');
      background-size: 1em 1em;
      background-position: center;
      background-repeat: no-repeat;
    }

    .actions {
      margin-top: 2rem;
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      cursor: pointer;
      font-size: 1rem;
      font-weight: 600;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .btn-primary {
      background-color: #E50914;
      color: #fff;
    }
    .btn-primary:hover:not(:disabled) {
      background-color: #b00612;
    }

    .btn-link {
      background: none;
      color: #ccc;
    }
    .btn-link:hover {
      color: #fff;
      text-decoration: underline;
    }

    .validation-error {
      color: #ff4c4c;
      font-size: 0.85rem;
      margin-top: 0.3rem;
    }

    .alert {
      padding: 1rem 1.5rem;
      margin-top: 2rem;
      border-radius: 8px;
      font-size: 1rem;
      display: flex;
      align-items: center;
      gap: 0.8rem;
    }

    .alert-info {
      color: #fff;
      background-color: #333;
      border: 1px solid #555;
    }

    .alert-danger {
      color: #ff4c4c;
      background-color: #2a1e1e;
      border: 1px solid #ff4c4c;
    }

    .spinner {
      border: 4px solid #555;
      border-top: 4px solid #E50914;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      animation: spin 1s linear infinite;
      display: inline-block;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `]
})
export class PlaylistCreateComponent {
  public playlistService = inject(PlaylistService);
  private router = inject(Router);
  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      is_public: [false],
    });
  }

  onSubmit() {
    this.form.markAllAsTouched();
    if (this.form.valid && !this.playlistService.loading()) {
      this.playlistService.createPlaylist(this.form.value).subscribe({
        next: () => this.router.navigate(['/playlist']),
        error: (err) => alert('Échec : ' + (err.message || 'Erreur inconnue'))
      });
    } else if (this.form.invalid) {
      alert('Veuillez remplir les champs obligatoires.');
    }
  }
}
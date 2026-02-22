import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl, FormGroup, ReactiveFormsModule, Validators,
} from '@angular/forms';
import { UserService } from '../services/user.service';
import { AuthService } from '../../auth/services/auth.service';
import { NgIf } from '@angular/common';
import { UserUpdateDto } from '../user.model';
import { HttpClient } from '@angular/common/http';
import { catchError, of } from 'rxjs';

interface TeacherStats {
  total_courses:  number;
  total_likes:    number;
  total_views:    number;
  total_comments: number;
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, NgIf],
  template: `
    <div class="page-wrap">

      <!-- ══ STATS (prof only) ══ -->
      <div class="stats-bar" *ngIf="authService.hasRole('teacher') && stats">
        <div class="stat-card" style="--d:0ms">
          <span class="stat-icon">🎬</span>
          <span class="stat-val">{{ stats.total_courses }}</span>
          <span class="stat-lbl">Vidéos</span>
        </div>
        <div class="stat-card" style="--d:70ms">
          <span class="stat-icon">❤️</span>
          <span class="stat-val">{{ stats.total_likes }}</span>
          <span class="stat-lbl">Likes</span>
        </div>
        <div class="stat-card" style="--d:140ms">
          <span class="stat-icon">👁️</span>
          <span class="stat-val">{{ stats.total_views }}</span>
          <span class="stat-lbl">Vues</span>
        </div>
        <div class="stat-card" style="--d:210ms">
          <span class="stat-icon">💬</span>
          <span class="stat-val">{{ stats.total_comments }}</span>
          <span class="stat-lbl">Commentaires</span>
        </div>
      </div>

      <!-- Stats loading skeleton -->
      <div class="stats-bar skeleton" *ngIf="authService.hasRole('teacher') && statsLoading">
        <div class="stat-card skel" *ngFor="let i of [1,2,3,4]"></div>
      </div>

      <!-- ══ PROFILE CARD ══ -->
      <div class="profile-card">

        <h1 class="card-title">Mon Profil</h1>

        <div *ngIf="userService.loading()" class="alert loading">
          <div class="spinner"></div>
          Chargement du profil...
        </div>

        <div *ngIf="userService.error()" class="alert error">
          ⚠ {{ userService.error() }}
        </div>

        <div *ngIf="userService.currentUser() as user">
          <form [formGroup]="form" (ngSubmit)="onSubmit()">

            <div class="form-group">
              <label>Nom</label>
              <input type="text" formControlName="name" placeholder="Votre nom"/>
              <div class="val-err" *ngIf="form.get('name')?.invalid && form.get('name')?.touched">
                Le nom est requis
              </div>
            </div>

            <div class="form-group">
              <label>Email</label>
              <input type="email" formControlName="email" placeholder="votre@email.com"/>
              <div class="val-err" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
                Email valide requis
              </div>
            </div>

            <div class="form-group" *ngIf="authService.hasRole('admin')">
              <label>Rôle</label>
              <select formControlName="role">
                <option value="admin">Admin</option>
                <option value="teacher">Enseignant</option>
                <option value="student">Étudiant</option>
              </select>
            </div>

            <div class="form-group" *ngIf="authService.hasRole('admin')">
              <label>ID Agence</label>
              <input type="number" formControlName="branch_id" placeholder="ID de l'agence"/>
            </div>

            <button type="submit" class="btn-save" [disabled]="form.invalid">
              Enregistrer
            </button>

          </form>
        </div>

      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600;700&display=swap');

    :host {
      --red:      #e50914;
      --red-dim:  #b20710;
      --red-glow: rgba(229,9,20,0.3);
      --bg:       #141414;
      --card:     #1f1f1f;
      --card2:    #2b2b2b;
      --border:   #333;
      --txt:      #e5e5e5;
      --muted:    #999;
      font-family: 'Barlow', sans-serif;
      background: var(--bg);
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }

    .page-wrap {
      width: 100%;
      max-width: 520px;
      padding: 2.5rem 1rem 3rem;
      display: flex;
      flex-direction: column;
      gap: 1.2rem;
    }

    /* ── STATS BAR ── */
    .stats-bar {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 0.7rem;
    }

    .stat-card {
      background: #1a1a1a;
      border: 1px solid #2a2a2a;
      border-radius: 6px;
      padding: 1rem 0.8rem 0.8rem;
      display: flex; flex-direction: column;
      align-items: center; gap: 0.25rem;
      text-align: center;
      animation: fadeUp 0.35s ease both;
      animation-delay: var(--d, 0ms);
      transition: border-color 0.2s, transform 0.2s;
      position: relative; overflow: hidden;
    }
    .stat-card::after {
      content: ''; position: absolute;
      bottom: 0; left: 0; right: 0; height: 2px;
      background: var(--red); transform: scaleX(0);
      transform-origin: left; transition: transform 0.3s;
    }
    .stat-card:hover {
      border-color: rgba(229,9,20,0.4);
      transform: translateY(-2px);
    }
    .stat-card:hover::after { transform: scaleX(1); }

    .stat-icon { font-size: 1.3rem; }
    .stat-val {
      font-family: 'Bebas Neue', sans-serif;
      font-size: 2rem; line-height: 1;
      color: #fff; letter-spacing: 0.04em;
    }
    .stat-lbl {
      font-size: 0.62rem; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.1em;
      color: #555;
    }

    /* Skeleton */
    .stats-bar.skeleton .stat-card.skel {
      background: linear-gradient(90deg, #1a1a1a 25%, #222 50%, #1a1a1a 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
      height: 90px;
    }
    @keyframes shimmer {
      0%   { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* ── PROFILE CARD ── */
    .profile-card {
      background: var(--card);
      border-radius: 10px;
      padding: 2.2rem 2rem;
      color: var(--txt);
      box-shadow: 0 0 40px rgba(0,0,0,0.7);
      border: 1px solid #2a2a2a;
    }

    .card-title {
      font-family: 'Bebas Neue', sans-serif;
      font-size: 2rem; font-weight: 400;
      letter-spacing: 0.12em; text-align: center;
      margin: 0 0 1.8rem; color: #fff;
    }

    form {
      display: flex; flex-direction: column; gap: 1.1rem;
    }

    .form-group { display: flex; flex-direction: column; }

    label {
      margin-bottom: 0.4rem; font-weight: 600;
      font-size: 0.72rem; text-transform: uppercase;
      letter-spacing: 0.08em; color: var(--muted);
    }

    input, select {
      padding: 0.75rem 1rem;
      border-radius: 5px; border: 1px solid var(--border);
      background: var(--card2); color: #fff;
      font-family: 'Barlow', sans-serif; font-size: 0.92rem;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    input::placeholder { color: #444; }
    input:focus, select:focus {
      border-color: var(--red); outline: none;
      box-shadow: 0 0 0 3px rgba(229,9,20,0.15);
    }
    select option { background: var(--card2); }

    .btn-save {
      margin-top: 0.5rem; padding: 0.85rem;
      background: var(--red); border: none; border-radius: 5px;
      color: #fff; font-family: 'Barlow', sans-serif;
      font-weight: 700; font-size: 0.9rem; letter-spacing: 0.08em;
      text-transform: uppercase; cursor: pointer;
      transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
    }
    .btn-save:hover:not(:disabled) {
      background: #ff1a27;
      transform: translateY(-1px);
      box-shadow: 0 4px 16px var(--red-glow);
    }
    .btn-save:disabled { background: #444; cursor: not-allowed; }

    .alert {
      padding: 0.9rem 1rem; border-radius: 5px;
      margin-bottom: 1.2rem; font-size: 0.88rem;
      display: flex; align-items: center; gap: 0.7rem;
    }
    .loading { background: rgba(255,255,255,0.07); color: var(--muted); }
    .error   { background: rgba(229,9,20,0.15); color: #ff5555; border: 1px solid rgba(229,9,20,0.3); }

    .spinner {
      width: 16px; height: 16px;
      border: 2px solid rgba(255,255,255,0.2);
      border-top-color: var(--red);
      border-radius: 50%;
      animation: spin 0.85s linear infinite; flex-shrink: 0;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .val-err { color: #ff5555; font-size: 0.75rem; margin-top: 0.3rem; }

    @keyframes fadeUp {
      from { opacity:0; transform:translateY(10px); }
      to   { opacity:1; transform:translateY(0); }
    }

    @media (max-width: 480px) {
      .page-wrap { padding: 1.5rem 0.8rem 2rem; }
      .stats-bar { grid-template-columns: repeat(2,1fr); }
      .profile-card { padding: 1.5rem 1.2rem; }
      .stat-val { font-size: 1.7rem; }
    }
  `]
})
export class ProfileComponent implements OnInit {
  userService  = inject(UserService);
  authService  = inject(AuthService);
  private http = inject(HttpClient);

  stats: TeacherStats | null = null;
  statsLoading = false;

  form = new FormGroup({
    name:      new FormControl('', [Validators.required]),
    email:     new FormControl('', [Validators.required, Validators.email]),
    role:      new FormControl({ value: '', disabled: !this.authService.hasRole('admin') }),
    branch_id: new FormControl<number | null>(null),
  });

  ngOnInit(): void {
    this.userService.loadCurrentUser().subscribe();

    this.userService.currentUser$.subscribe((user) => {
      if (user) {
        this.form.patchValue({
          name: user.name, email: user.email,
          role: user.role, branch_id: user.branch_id ?? null,
        }, { emitEvent: false });

        // Load stats only for teachers
        if (this.authService.hasRole('teacher')) {
          this.loadTeacherStats(user.id);
        }
      }
    });
  }

  loadTeacherStats(teacherId: number): void {
    this.statsLoading = true;
    this.http.get<TeacherStats>(`/courses/stats/teacher/${teacherId}`)
      .pipe(catchError(() => of(null)))
      .subscribe(data => {
        this.stats = data;
        this.statsLoading = false;
      });
  }

  onSubmit(): void {
    if (this.form.valid) {
      const currentUser = this.userService.currentUser();
      if (!currentUser) return;

      const updates: UserUpdateDto = {
        name:  this.form.value.name!,
        email: this.form.value.email!,
        ...(this.authService.hasRole('admin') && {
          role:      (this.form.value.role as 'admin' | 'student' | 'teacher') ?? undefined,
          branch_id: this.form.value.branch_id ?? undefined,
        }),
      };

      this.userService.updateUser(currentUser.id, updates).subscribe({
        error: (err) => alert('Erreur : ' + err.message),
      });
    }
  }
}
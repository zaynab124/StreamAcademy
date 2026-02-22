import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../services/user.service';
import { AuthService } from '../../auth/services/auth.service';
import { NgFor, NgIf, TitleCasePipe, CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { forkJoin, catchError, of } from 'rxjs';

interface AdminStats {
  total_users:    number;
  total_likes:    number;
  total_views:    number;
  total_comments: number;
  total_courses:  number;
  total_watch_seconds: number;
}

@Component({
  standalone: true,
  imports: [NgFor, NgIf, RouterLink, TitleCasePipe, CommonModule],
  template: `
  <div class="container">

    <h2 class="dashboard-title">
      <span class="title-accent">■</span> Tableau de bord des utilisateurs
    </h2>

    <!-- ══ KPI CARDS ══ -->
    <div class="kpi-row">
      <div class="kpi-card" style="--d:0ms">
        <span class="kpi-icon">👥</span>
        <span class="kpi-val">{{ stats?.total_users ?? '—' }}</span>
        <span class="kpi-lbl">Utilisateurs</span>
      </div>
      <div class="kpi-card" style="--d:60ms">
        <span class="kpi-icon">🎬</span>
        <span class="kpi-val">{{ stats?.total_courses ?? '—' }}</span>
        <span class="kpi-lbl">Vidéos</span>
      </div>
      <div class="kpi-card" style="--d:120ms">
        <span class="kpi-icon">❤️</span>
        <span class="kpi-val">{{ stats?.total_likes ?? '—' }}</span>
        <span class="kpi-lbl">Likes</span>
      </div>
      <div class="kpi-card" style="--d:180ms">
        <span class="kpi-icon">👁️</span>
        <span class="kpi-val">{{ stats?.total_views ?? '—' }}</span>
        <span class="kpi-lbl">Vues</span>
      </div>
      <div class="kpi-card" style="--d:240ms">
        <span class="kpi-icon">💬</span>
        <span class="kpi-val">{{ stats?.total_comments ?? '—' }}</span>
        <span class="kpi-lbl">Commentaires</span>
      </div>
      <div class="kpi-card kpi-card--accent" style="--d:300ms">
        <span class="kpi-icon">⏱️</span>
        <span class="kpi-val">{{ formatWatch(stats?.total_watch_seconds) }}</span>
        <span class="kpi-lbl">Durée visionnage</span>
      </div>
    </div>

    <div *ngIf="statsError" class="alert alert-danger" style="margin-bottom:1.5rem">
      <span class="icon-warning">!</span> {{ statsError }}
    </div>

    <!-- ══ CONTROLS ══ -->
    <div class="controls">
      <div class="form-group">
        <label for="roleFilter">Filtrer par rôle</label>
        <select id="roleFilter" (change)="onRoleFilterChange($event)">
          <option value="">Tous les rôles</option>
          <option *ngFor="let role of roles" [value]="role">{{ role | titlecase }}</option>
        </select>
      </div>

      <div class="form-group">
        <label for="branchSearch">Aller à l'agence</label>
        <div class="input-button-group">
          <input type="number" id="branchSearch" #branchInput
            (keyup.enter)="navigateToBranch(branchInput.value)"
            placeholder="ID de l'agence"/>
          <button class="btn btn-secondary" (click)="navigateToBranch(branchInput.value)">Aller</button>
        </div>
      </div>

      <button class="btn btn-primary" (click)="refreshUsers()">↺ Actualiser</button>
    </div>

    <!-- ══ LOADING / ERROR ══ -->
    <div *ngIf="userService.loading()" class="alert alert-info">
      <span class="spinner"></span> Chargement des utilisateurs...
    </div>
    <div *ngIf="userService.error()" class="alert alert-danger">
      <span class="icon-warning">!</span> Erreur : {{ userService.error() }}
    </div>

    <!-- ══ TABLE ══ -->
    <div class="table-container" *ngIf="!userService.loading() && !userService.error()">
      <div *ngIf="userService.users().length === 0" class="empty-table">
        Aucun utilisateur trouvé.
      </div>
      <table *ngIf="userService.users().length > 0">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Agence</th>
            <th class="actions-column">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let user of userService.users()">
            <td>{{ user.name }}</td>
            <td>{{ user.email }}</td>
            <td>
              <span class="role-badge role-{{ user.role }}">{{ user.role | titlecase }}</span>
            </td>
            <td>{{ user.branch_id || '-' }}</td>
            <td class="actions-cell">
              <a [routerLink]="['/user/management/edit/', user.id]" class="btn btn-outline-primary btn-sm">
                Modifier
              </a>
              <button (click)="deleteUser(user.id)" *ngIf="authService.hasRole('admin')"
                class="btn btn-danger btn-sm">
                Supprimer
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600;700&display=swap');

    :host {
      --red:      #e50914;
      --red-dim:  #b20710;
      --red-glow: rgba(229,9,20,0.3);
      --bg:       #0a0a0a;
      --dark:     #141414;
      --card:     #1c1c1c;
      --border:   #2a2a2a;
      --silver:   #a0a0a0;
      --white:    #e5e5e5;
      font-family: 'Barlow', sans-serif;
      background: var(--bg);
      color: var(--white);
      min-height: 100vh;
      display: block;
      padding: 2.5rem;
      box-sizing: border-box;
      background-image:
        radial-gradient(ellipse at top left,    rgba(229,9,20,0.07) 0%, transparent 55%),
        radial-gradient(ellipse at bottom right, rgba(229,9,20,0.04) 0%, transparent 50%);
    }

    .container {
      max-width: 1280px; margin: 0 auto;
      background: var(--dark); padding: 2.5rem 3rem;
      border-radius: 4px; border: 1px solid var(--border);
      box-shadow: 0 0 0 1px rgba(229,9,20,0.08), 0 20px 60px rgba(0,0,0,0.7);
      box-sizing: border-box;
    }

    /* TITLE */
    .dashboard-title {
      font-family: 'Bebas Neue', sans-serif; font-size: 2.8rem;
      font-weight: 400; letter-spacing: 0.12em; text-transform: uppercase;
      margin: 0 0 1.8rem; padding-bottom: 1.2rem;
      border-bottom: 2px solid var(--border);
      display: flex; align-items: center; gap: 0.6rem;
    }
    .title-accent {
      color: var(--red); font-size: 1.4rem;
      animation: pulse 2s ease-in-out infinite;
    }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }

    /* KPI GRID */
    .kpi-row {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 0.85rem;
      margin-bottom: 2rem;
    }

    .kpi-card {
      background: #1a1a1a; border: 1px solid var(--border);
      border-radius: 6px; padding: 1.1rem 0.9rem 0.85rem;
      display: flex; flex-direction: column; gap: 0.2rem;
      position: relative; overflow: hidden;
      animation: fadeUp 0.35s ease both; animation-delay: var(--d,0ms);
      transition: border-color 0.2s, transform 0.2s;
    }
    .kpi-card::after {
      content: ''; position: absolute;
      bottom: 0; left: 0; right: 0; height: 2px;
      background: var(--red); transform: scaleX(0);
      transform-origin: left; transition: transform 0.3s ease;
    }
    .kpi-card:hover { border-color: rgba(229,9,20,0.4); transform: translateY(-3px); }
    .kpi-card:hover::after { transform: scaleX(1); }

    /* Special accent card for watch time */
    .kpi-card--accent {
      border-color: rgba(229,9,20,0.2);
      background: linear-gradient(135deg, #1a1a1a 60%, rgba(229,9,20,0.05));
    }
    .kpi-card--accent::after { background: linear-gradient(90deg, var(--red), #ff6b35); }

    .kpi-icon { font-size: 1.2rem; line-height: 1; }
    .kpi-val {
      font-family: 'Bebas Neue', sans-serif; font-size: 2rem;
      line-height: 1.05; color: #fff; letter-spacing: 0.04em;
      margin-top: 0.1rem;
    }
    .kpi-lbl {
      font-size: 0.6rem; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.1em; color: #555;
    }

    @keyframes fadeUp {
      from { opacity:0; transform:translateY(10px); }
      to   { opacity:1; transform:translateY(0); }
    }

    /* CONTROLS */
    .controls {
      display: flex; gap: 1.5rem; margin-bottom: 1.8rem;
      align-items: flex-end; flex-wrap: wrap;
    }
    .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
    .form-group label {
      font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em;
      text-transform: uppercase; color: var(--silver);
    }
    select {
      padding: 0.72rem 2.2rem 0.72rem 1rem;
      border: 1px solid var(--border); border-radius: 3px;
      background: var(--card); font-family: 'Barlow', sans-serif;
      font-size: 0.92rem; color: var(--white); cursor: pointer;
      appearance: none;
      background-image: url('data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3e%3cpath fill=%27none%27 stroke=%27%23e50914%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%272%27 d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e');
      background-repeat: no-repeat; background-position: right 0.8rem center;
      background-size: 11px; transition: border-color 0.2s, box-shadow 0.2s; min-width: 170px;
    }
    select:focus { outline: 0; border-color: var(--red); box-shadow: 0 0 0 2px var(--red-glow); }
    select option { background: var(--card); }

    .input-button-group { display: flex; gap: 0.5rem; align-items: stretch; }
    .input-button-group input[type="number"] {
      padding: 0.72rem 1rem; border: 1px solid var(--border); border-radius: 3px;
      background: var(--card); font-family: 'Barlow', sans-serif;
      font-size: 0.92rem; color: var(--white); width: 130px; box-sizing: border-box;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .input-button-group input[type="number"]:focus {
      outline: none; border-color: var(--red); box-shadow: 0 0 0 2px var(--red-glow);
    }
    .input-button-group input[type="number"]::placeholder { color: #444; }

    /* BUTTONS */
    .btn {
      padding: 0.72rem 1.5rem; border: 1px solid transparent; border-radius: 3px;
      cursor: pointer; font-family: 'Barlow', sans-serif; font-size: 0.88rem;
      font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
      transition: all 0.18s ease; text-decoration: none;
      display: inline-flex; align-items: center; justify-content: center;
      gap: 0.4rem; white-space: nowrap;
    }
    .btn-sm { padding: 0.32rem 0.8rem; font-size: 0.75rem; border-radius: 2px; }
    .btn-primary { background: var(--red); color: #fff; border-color: var(--red); }
    .btn-primary:hover { background: var(--red-dim); box-shadow: 0 4px 16px var(--red-glow); transform: translateY(-1px); }
    .btn-secondary { background: transparent; border-color: var(--red); color: var(--red); }
    .btn-secondary:hover { background: var(--red); color: #fff; }
    .btn-outline-primary { background: transparent; border-color: #3a3a3a; color: var(--silver); }
    .btn-outline-primary:hover { border-color: var(--red); color: var(--white); background: rgba(229,9,20,0.08); }
    .btn-danger { background: transparent; border-color: #5a1a1c; color: #e87072; }
    .btn-danger:hover { background: var(--red); border-color: var(--red); color: #fff; box-shadow: 0 4px 12px var(--red-glow); }
    button:disabled, .btn:disabled { opacity: 0.35; cursor: not-allowed; transform: none !important; box-shadow: none !important; }

    /* ALERTS */
    .alert {
      padding: 1rem 1.4rem; margin-bottom: 1.5rem; border-radius: 3px;
      font-size: 0.92rem; display: flex; align-items: center; gap: 0.8rem;
    }
    .alert-info    { background: rgba(229,9,20,0.06); border: 1px solid rgba(229,9,20,0.18); color: var(--silver); }
    .alert-danger  { background: rgba(229,9,20,0.1);  border: 1px solid rgba(229,9,20,0.35); color: #ff7070; }
    .spinner {
      border: 3px solid rgba(229,9,20,0.2); border-top-color: var(--red);
      border-radius: 50%; width: 20px; height: 20px;
      animation: spin 0.85s linear infinite; flex-shrink: 0;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .icon-warning { font-weight: 700; color: var(--red); flex-shrink: 0; }

    /* TABLE */
    .empty-table { text-align: center; padding: 3rem; color: #444; font-size: 0.92rem; }
    .table-container { overflow-x: auto; border-radius: 3px; border: 1px solid var(--border); background: var(--card); }
    table { width: 100%; border-collapse: collapse; }
    thead { background: #111; border-bottom: 2px solid var(--red); }
    th {
      padding: 0.9rem 1.3rem; text-align: left; font-size: 0.68rem;
      font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--red);
    }
    td {
      padding: 0.9rem 1.3rem; text-align: left; border-bottom: 1px solid var(--border);
      color: var(--silver); font-size: 0.92rem; vertical-align: middle;
    }
    tbody tr { transition: background 0.15s; }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover { background: rgba(229,9,20,0.04); }
    tbody tr:hover td { color: var(--white); }
    .actions-column { width: 180px; min-width: 150px; }
    .actions-cell { display: flex; gap: 0.5rem; align-items: center; }

    /* ROLE BADGES */
    .role-badge {
      display: inline-block; padding: 0.22rem 0.65rem; border-radius: 2px;
      font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
    }
    .role-student   { background: rgba(255,255,255,0.05); color: #888; border: 1px solid #333; }
    .role-teacher   { background: rgba(229,9,20,0.1); color: #e87072; border: 1px solid rgba(229,9,20,0.25); }
    .role-admin     { background: var(--red); color: #fff; border-color: var(--red-dim); box-shadow: 0 0 8px var(--red-glow); }
    .role-moderator { background: rgba(110,231,183,0.1); color: #6ee7b7; border: 1px solid rgba(110,231,183,0.25); }

    /* RESPONSIVE */
    @media (max-width: 1100px) {
      .kpi-row { grid-template-columns: repeat(3, 1fr); }
    }
    @media (max-width: 992px) {
      :host { padding: 1.5rem; }
      .container { padding: 2rem; }
      .dashboard-title { font-size: 2.2rem; }
      .kpi-row { grid-template-columns: repeat(3, 1fr); }
      .controls { flex-direction: column; align-items: stretch; gap: 1rem; }
      select { min-width: unset; width: 100%; }
    }
    @media (max-width: 600px) {
      :host { padding: 1rem; }
      .container { padding: 1.2rem; }
      .dashboard-title { font-size: 1.8rem; }
      .kpi-row { grid-template-columns: repeat(2, 1fr); gap: 0.6rem; }
      .kpi-val { font-size: 1.7rem; }
      th, td { padding: 0.7rem 0.9rem; }
      .input-button-group { flex-direction: column; }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  userService  = inject(UserService);
  authService  = inject(AuthService);
  router       = inject(Router);
  private http = inject(HttpClient);

  roles = ['student', 'teacher', 'admin'];

  stats: AdminStats | null = null;
  statsError = '';

  ngOnInit(): void {
    this.loadUsers();
    this.loadStats();
  }

  loadStats(): void {
    this.statsError = '';
    forkJoin({
      users:   this.http.get<any>('/users/stats').pipe(catchError(() => of(null))),
      courses: this.http.get<any>('/courses/stats').pipe(catchError(() => of(null))),
    }).subscribe(({ users, courses }) => {
      this.stats = {
        total_users:         users?.total_users          ?? 0,
        total_likes:         courses?.total_likes         ?? 0,
        total_views:         courses?.total_views         ?? 0,
        total_comments:      courses?.total_comments      ?? 0,
        total_courses:       courses?.total_courses       ?? 0,
        total_watch_seconds: courses?.total_watch_seconds ?? 0,
      };
    });
  }

  /** Format minutes → "2h 34m" or "45m" */
  formatWatch(seconds: number | undefined): string {
  if (seconds === undefined || seconds === null) return '—';
  if (seconds === 0) return '0s';

  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (d > 0) return `${d}j ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

  loadUsers(role?: string): void {
    const validRole = role && this.roles.includes(role)
      ? (role as 'student' | 'teacher' | 'admin')
      : undefined;
    this.userService.loadUsers(validRole ? { role: validRole } : undefined).subscribe({
      error: (err) => console.error('Failed to load users:', err),
    });
  }

  navigateToBranch(branchId: string): void {
    if (branchId) this.router.navigate(['/user/management/branch', branchId]);
  }

  onRoleFilterChange(event: Event): void {
    const role = (event.target as HTMLSelectElement).value;
    this.loadUsers(role || undefined);
  }

  deleteUser(id: number): void {
    if (confirm('Supprimer cet utilisateur définitivement ?')) {
      this.userService.deleteUser(id).subscribe({
        next: () => this.refreshUsers(),
        error: (err) => alert('Erreur : ' + (err.error?.message || err.message || 'Erreur inconnue')),
      });
    }
  }

  refreshUsers(): void {
    const el = document.getElementById('roleFilter') as HTMLSelectElement;
    if (el) el.value = '';
    this.loadUsers(undefined);
  }
}
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, CommonModule } from '@angular/common';
import { PlaylistService } from '../services/playlist.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { AuthService } from '../../auth/services/auth.service';
import { Playlist } from '../playlist.model';

@Component({
  selector: 'app-playlist-list',
  standalone: true,
  imports: [NgFor, NgIf, RouterLink, CommonModule],
  template: `
    <div class="container page-container">
      <div class="controls playlist-controls">
        <a routerLink="/playlist/create" class="btn btn-primary">
          Créer une nouvelle playlist
        </a>
        <button
          (click)="refreshPublicPlaylists()"
          class="btn btn-outline-primary"
        >
          Actualiser les playlists publiques
        </button>
      </div>

      <div *ngIf="service.loading()" class="alert alert-info">
        <span class="spinner"></span> Chargement des playlists...
      </div>
      

      <h2 class="dashboard-title">Mes playlists</h2>
      <div class="playlist-grid">
        <div *ngFor="let playlist of service.playlists()" class="playlist-card">
          <div class="playlist-card-header">
            <h3 class="playlist-card-title">{{ playlist.name }}</h3>
            <div class="playlist-actions">
              <button
                (click)="deletePlaylist(playlist)"
                class="btn btn-danger btn-sm"
              >
                Supprimer
              </button>
              <a
                [routerLink]="['/playlist/edit', playlist.id]"
                class="btn btn-outline-secondary btn-sm"
              >
                Modifier
              </a>
            </div>
          </div>

          <div *ngIf="playlist.course_count; else noCourses">
            <p>{{ playlist.course_count }} cours</p>
          </div>
          <ng-template #noCourses>
            <p class="playlist-course-count no-courses">
              Aucun cours dans cette playlist
            </p>
          </ng-template>

          <div class="playlist-card-actions">
            <a
              [routerLink]="['/playlist', playlist.id]"
              class="btn btn-outline-primary btn-sm"
            >
              Voir la playlist
            </a>
          </div>
        </div>
      </div>

      <h2 class="dashboard-title">Playlists publiques</h2>
      <div class="playlist-grid">
        <div
          *ngFor="let playlist of service.publicPlaylists()"
          class="playlist-card public"
        >
          <h3 class="playlist-card-title">{{ playlist.name }}</h3>
          <div *ngIf="playlist.course_count; else noCoursesPublic">
            <p>{{ playlist.course_count }} cours</p>
          </div>
          <ng-template #noCoursesPublic>
            <p class="playlist-course-count no-courses">
              Aucun cours dans cette playlist
            </p>
          </ng-template>
          <div class="playlist-card-actions">
            <a
              [routerLink]="['/playlist', playlist.id]"
              class="btn btn-outline-primary btn-sm"
            >
              Voir la playlist
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
`
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

:host {
  font-family: 'Poppins', sans-serif;
  background: #0f0f11;
  color: #ffffff;
  min-height: 100vh;
  display: block;
}

.page-container {
  max-width: 1200px;
  margin: 2.5rem auto;
  padding: 2.5rem;
  background: #18181b;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(176, 0, 32, 0.15);
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

.dashboard-title {
  font-size: 1.9rem;
  font-weight: 600;
  color: #ffffff;
  border-bottom: 2px solid rgba(176, 0, 32, 0.4);
  padding-bottom: 0.7rem;
}

.controls {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.7rem 1.4rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-primary {
  background: #b00020;
  color: white;
  box-shadow: 0 6px 20px rgba(176, 0, 32, 0.35);
}

.btn-primary:hover {
  background: #8e001a;
  transform: translateY(-3px);
}

.btn-outline-primary {
  background: transparent;
  border: 1px solid #b00020;
  color: #b00020;
}

.btn-outline-primary:hover {
  background: #b00020;
  color: white;
  transform: translateY(-2px);
}

.btn-danger {
  background: #ff1744;
  color: white;
}

.btn-danger:hover {
  background: #d50000;
  transform: translateY(-2px);
}

.btn-outline-secondary {
  background: transparent;
  border: 1px solid #999;
  color: #ddd;
}

.btn-outline-secondary:hover {
  background: #2a2a2e;
  color: white;
}

.btn-sm {
  padding: 0.4rem 0.8rem;
  font-size: 0.85rem;
}

.alert {
  padding: 1rem 1.4rem;
  border-radius: 8px;
  text-align: center;
}

.alert-info {
  background: rgba(176, 0, 32, 0.08);
  border: 1px solid rgba(176, 0, 32, 0.4);
  color: #ff4d6d;
}

.alert-danger {
  background: rgba(255, 23, 68, 0.1);
  border: 1px solid #ff1744;
  color: #ff6b81;
}

.spinner {
  border: 3px solid rgba(255,255,255,0.1);
  border-top: 3px solid #b00020;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  animation: spin 1s linear infinite;
  display: inline-block;
  margin-right: 8px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.8rem;
}

.playlist-card {
  background: #1f1f23;
  padding: 1.6rem;
  border-radius: 14px;
  border: 1px solid rgba(176, 0, 32, 0.25);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  transition: all 0.3s ease;
}

.playlist-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 10px 30px rgba(176, 0, 32, 0.25);
}

.playlist-card.public {
  background: #241417;
  border: 1px solid rgba(255, 23, 68, 0.5);
}

.playlist-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.playlist-card-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  color: #ffffff;
}

.playlist-course-count {
  color: #aaa;
  font-size: 0.9rem;
}

.playlist-course-count.no-courses {
  font-style: italic;
  color: #666;
}

.playlist-card-actions {
  margin-top: 1rem;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .page-container {
    padding: 1.5rem;
  }

  .controls {
    flex-direction: column;
  }

  .controls .btn {
    width: 100%;
  }

  .playlist-grid {
    grid-template-columns: 1fr;
  }
}
`]
})
export class PlaylistListComponent {
  service = inject(PlaylistService);
  authService = inject(AuthService);

  refreshPublicPlaylists() {
    this.service.loadPublicPlaylists().subscribe({
      error: (err: any) => console.error('Échec de l\'actualisation :', err),
    });
  }

  deletePlaylist(playlist: Playlist) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette playlist ?')) {
      return;
    }

    this.service.deletePlaylist(playlist.id).subscribe({
      next: () => {
        if (playlist.is_public) {
          this.refreshPublicPlaylists();
        } else {
          this.service.loadUserPlaylists().subscribe();
        }
      },
      error: (err: any) => console.error('Échec de la suppression :', err),
    });
  }

  ngOnInit() {
    this.service.loadUserPlaylists().subscribe();
    this.service.loadPublicPlaylists().subscribe();
  }
}
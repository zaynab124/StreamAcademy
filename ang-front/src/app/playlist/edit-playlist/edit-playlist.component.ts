// edit-playlist.component.ts
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PlaylistService } from '../services/playlist.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';

@Component({
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
  ],
  template: `
    <div class="container page-container form-page-container">
      <h2 class="dashboard-title">Modifier la playlist</h2>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <!-- Nom de la playlist -->
        <div class="form-group">
          <label for="playlistName" class="form-label">Nom de la playlist</label>
          <input
            type="text"
            id="playlistName"
            formControlName="name"
            class="form-control"
          />
        </div>

        <!-- Statut public -->
        <div class="form-check">
          <input
            type="checkbox"
            formControlName="is_public"
            id="isPublic"
            class="form-check-input"
          />
          <label for="isPublic" class="form-check-label">Playlist publique</label>
        </div>

        <!-- Liste des cours -->
        <div class="course-list-section">
          <h3 class="dashboard-subtitle">Cours dans la playlist</h3>
          <div *ngIf="playlist?.courses?.length > 0; else noCourses">
            <div *ngFor="let course of playlist.courses" class="course-item">
              <span class="course-title">{{ course.title }}</span>
              <button
                type="button"
                (click)="removeCourse(course.id)"
                class="btn btn-danger btn-sm"
              >
                Retirer
              </button>
            </div>
          </div>
          <ng-template #noCourses>
            <div class="empty-course-list">Aucun cours ajouté pour le moment.</div>
          </ng-template>
        </div>

        <!-- Actions du formulaire -->
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Enregistrer les modifications</button>
          <button
            type="button"
            (click)="removeAllCourses()"
            class="btn btn-outline-danger"
          >
            Retirer tous les cours
          </button>
          <button
            type="button"
            (click)="router.navigate(['/playlist'])"
            class="btn btn-outline-primary"
          >
            Annuler
          </button>
        </div>
      </form>

      <div *ngIf="service.loading()" class="alert alert-info">
        <span class="spinner"></span> Chargement de la playlist...
      </div>
      <div *ngIf="service.error()" class="alert alert-danger">
        <span class="icon-warning">!</span> {{ service.error() }}
      </div>
    </div>
  `,
  styles: [
  `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

  :host {
    font-family: 'Poppins', sans-serif;
    background: linear-gradient(135deg, #0f0f0f, #1a1a1a);
    color: #ffffff;
    min-height: 100vh;
    display: block;
    padding: 2rem 1rem;
  }

  /* === Container === */
  .page-container {
    max-width: 800px;
    margin: auto;
    background: #111111;
    padding: 2.5rem;
    border-radius: 12px;
    box-shadow: 0 0 30px rgba(225, 6, 0, 0.15);
    border: 1px solid rgba(225, 6, 0, 0.2);
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  .dashboard-title {
    font-size: 1.8rem;
    font-weight: 600;
    color: #e10600;
    border-bottom: 2px solid rgba(225, 6, 0, 0.3);
    padding-bottom: 0.8rem;
    margin: 0;
  }

  /* === Form === */
  form {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .form-label {
    font-weight: 600;
    margin-bottom: 0.5rem;
    color: #ffffff;
  }

  .form-control {
    width: 100%;
    padding: 0.8rem 1rem;
    border-radius: 8px;
    background-color: #1a1a1a;
    border: 2px solid rgba(225, 6, 0, 0.3);
    color: #ffffff;
    transition: 0.3s ease;
  }

  .form-control:focus {
    outline: none;
    border-color: #e10600;
    box-shadow: 0 0 10px rgba(225, 6, 0, 0.4);
  }

  /* === Checkbox === */
  .form-check {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .form-check-label {
    color: #bbbbbb;
  }

  /* === Course Section === */
  .dashboard-subtitle {
    color: #e10600;
    font-size: 1.4rem;
    font-weight: 600;
  }

  .course-item {
    background-color: #1a1a1a;
    padding: 0.8rem 1rem;
    border-radius: 8px;
    border: 1px solid rgba(225, 6, 0, 0.2);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .course-title {
    color: #ffffff;
  }

  .empty-course-list {
    padding: 1rem;
    text-align: center;
    color: #888;
    border: 1px dashed rgba(225, 6, 0, 0.4);
    border-radius: 8px;
  }

  /* === Buttons === */
  .btn {
    padding: 0.7rem 1.5rem;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: 0.3s ease;
    border: none;
  }

  .btn-primary {
    background: #e10600;
    color: white;
    box-shadow: 0 0 15px rgba(225, 6, 0, 0.3);
  }

  .btn-primary:hover {
    background: #b30000;
    transform: translateY(-2px);
    box-shadow: 0 0 20px rgba(225, 6, 0, 0.5);
  }

  .btn-danger {
    background: #e10600;
    color: white;
  }

  .btn-danger:hover {
    background: #b30000;
  }

  .btn-outline-danger {
    background: transparent;
    border: 2px solid #e10600;
    color: #e10600;
  }

  .btn-outline-danger:hover {
    background: #e10600;
    color: white;
  }

  .btn-outline-primary {
    background: transparent;
    border: 2px solid #ffffff;
    color: #ffffff;
  }

  .btn-outline-primary:hover {
    background: #ffffff;
    color: #000000;
  }

  .btn-sm {
    padding: 0.4rem 0.8rem;
    font-size: 0.9rem;
  }

  .form-actions {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
    flex-wrap: wrap;
    margin-top: 2rem;
  }

  /* === Alerts === */
  .alert {
    padding: 1rem;
    border-radius: 8px;
    text-align: center;
  }

  .alert-info {
    background: rgba(225, 6, 0, 0.1);
    border: 1px solid rgba(225, 6, 0, 0.3);
    color: #ffffff;
  }

  .alert-danger {
    background: rgba(225, 6, 0, 0.15);
    border: 1px solid #e10600;
    color: #ffffff;
  }

  /* === Responsive === */
  @media (max-width: 768px) {
    .form-actions {
      flex-direction: column;
      align-items: stretch;
    }

    .form-actions .btn {
      width: 100%;
    }
  }
`]
})
export class EditPlaylistComponent {
  public service = inject(PlaylistService);
  private route = inject(ActivatedRoute);
  router = inject(Router);

  playlist: any;

  form = new FormGroup({
    name: new FormControl<string>('', { nonNullable: true }),
    is_public: new FormControl<boolean>(false, { nonNullable: true }),
  });

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    this.service.getPlaylistById(id).subscribe({
      next: (playlist: any) => {
        this.playlist = playlist;
        this.form.patchValue({
          name: playlist.name ?? '',
          is_public: playlist.is_public,
        });
      },
      error: (err: any) => {
        console.error('Échec du chargement de la playlist :', err);
      },
    });
  }

  onSubmit() {
    const formValue = this.form.getRawValue();
    this.service.updatePlaylist(this.playlist.id, formValue).subscribe({
      next: () => this.router.navigate(['/playlist']),
      error: (err: any) => {
        console.error('Échec de la mise à jour de la playlist :', err);
      },
    });
  }

  removeCourse(courseId: number) {
    this.service
      .removeCourseFromPlaylist(this.playlist.id, courseId)
      .subscribe({
        next: () => {
          this.playlist.courses = this.playlist.courses.filter(
            (c: any) => c.id !== courseId
          );
        },
        error: (err: any) => {
          console.error('Échec du retrait du cours :', err);
        },
      });
  }

  removeAllCourses() {
    if (confirm('Retirer tous les cours de cette playlist ?')) {
      this.service.removeAllCourses(this.playlist.id).subscribe({
        next: () => {
          this.playlist.courses = [];
        },
        error: (err: any) => {
          console.error('Échec du retrait de tous les cours :', err);
        },
      });
    }
  }
}
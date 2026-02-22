import { Component, inject, OnInit } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CourseService } from '../services/course.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIf, CommonModule } from '@angular/common';

@Component({
  selector: 'app-course-edit',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf, CommonModule],
  template: `
    <div class="container">
      <div class="form-card">
        <div *ngIf="course; else loading">
          <h2>
            Modifier le cours : <br />
            <b>{{ course.title | uppercase }}</b>
          </h2>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label for="title">Titre</label>
              <input
                id="title"
                type="text"
                formControlName="title"
                [class.invalid]="
                  form.controls['title'].invalid &&
                  form.controls['title'].touched
                "
                placeholder="Entrer le titre du cours"
              />
              @if (form.controls['title'].invalid &&
              form.controls['title'].touched) {
              <p class="error">Le titre est requis</p>
              }
            </div>

            <div class="form-group">
              <label for="description">Description</label>
              <textarea
                id="description"
                formControlName="description"
                [class.invalid]="
                  form.controls['description'].invalid &&
                  form.controls['description'].touched
                "
                placeholder="Décrire le contenu du cours"
              ></textarea>
              @if (form.controls['description'].invalid &&
              form.controls['description'].touched) {
              <p class="error">La description est requise</p>
              }
            </div>

            <div class="form-group">
              <label>Mise à jour de la vidéo (optionnel)</label>
              <div class="file-input-container">
                <input
                  type="file"
                  (change)="onFileChange($event)"
                  accept="video/*"
                  #fileInput
                  hidden
                />
                <button
                  type="button"
                  class="button-secondary"
                  (click)="fileInput.click()"
                >
                  Choisir une nouvelle vidéo
                </button>
                <span class="file-name">{{
                  selectedFile?.name || 'Aucun fichier choisi'
                }}</span>
              </div>
              @if (videoError) {
              <p class="error">{{ videoError }}</p>
              }
            </div>

            <div class="form-actions">
              <button
                type="submit"
                class="button-primary"
                [disabled]="form.invalid"
              >
                Mettre à jour le cours
              </button>
              <a routerLink="/courses" class="link-subtle">Annuler</a>
            </div>
          </form>
        </div>

        <ng-template #loading>
          <div class="loading-spinner">
            <div class="spinner"></div>
            <p>Chargement des détails du cours...</p>
          </div>
        </ng-template>
      </div>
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
  background: radial-gradient(circle at top, #1a0000 0%, #000000 60%);
  color: #ffffff;
  padding: 2rem;
  box-sizing: border-box;
}

.container {
  width: 100%;
  max-width: 700px;
}

.form-card {
  background: rgba(20, 20, 20, 0.95);
  border-radius: 16px;
  padding: 3rem;
  box-shadow:
    0 0 40px rgba(229, 9, 20, 0.25),
    0 0 80px rgba(229, 9, 20, 0.15);
  backdrop-filter: blur(12px);
  transition: 0.3s ease;
}

.form-card:hover {
  transform: translateY(-6px);
  box-shadow:
    0 0 60px rgba(229, 9, 20, 0.35),
    0 0 120px rgba(229, 9, 20, 0.2);
}

h2 {
  color: #e50914;
  font-size: 2.3rem;
  font-weight: 700;
  margin-bottom: 2rem;
}

h2 b {
  color: #ffffff;
  font-weight: 600;
}

.form-group {
  margin-bottom: 1.8rem;
}

label {
  display: block;
  margin-bottom: 0.6rem;
  font-weight: 600;
  color: #dddddd;
}

input[type='text'],
input[type='number'],
textarea,
select {
  width: 100%;
  padding: 1rem;
  border-radius: 10px;
  border: 1px solid rgba(229, 9, 20, 0.3);
  background: #111111;
  color: white;
  font-size: 1rem;
  transition: 0.3s ease;
}

textarea {
  min-height: 180px;
  resize: vertical;
}

input::placeholder,
textarea::placeholder {
  color: #888;
}

input:focus,
textarea:focus,
select:focus {
  outline: none;
  border-color: #e50914;
  box-shadow: 0 0 15px rgba(229, 9, 20, 0.4);
}

input.invalid,
textarea.invalid,
select.invalid {
  border-color: #ff4c4c;
  background: rgba(229, 9, 20, 0.1);
}

.error {
  color: #ff4c4c;
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

.button-primary {
  background: #e50914;
  color: white;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: 0.3s ease;
  box-shadow: 0 0 20px rgba(229, 9, 20, 0.4);
}

.button-primary:hover {
  background: #ff1f2d;
  box-shadow: 0 0 35px rgba(229, 9, 20, 0.6);
  transform: translateY(-2px);
}

.button-primary:disabled {
  background: rgba(229, 9, 20, 0.4);
  cursor: not-allowed;
  box-shadow: none;
}

.button-secondary {
  background: transparent;
  color: #e50914;
  border: 1px solid #e50914;
  padding: 0.8rem 1.4rem;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s ease;
}

.button-secondary:hover {
  background: #e50914;
  color: white;
}

.file-input-container {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 10px;
  border: 1px dashed rgba(229, 9, 20, 0.4);
  background: rgba(229, 9, 20, 0.05);
}

.file-name {
  color: #cccccc;
  font-size: 0.95rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 2rem;
}

.link-subtle {
  color: #bbbbbb;
  text-decoration: none;
  font-weight: 500;
  transition: 0.3s ease;
}

.link-subtle:hover {
  color: #e50914;
  text-decoration: underline;
}

.loading-spinner {
  text-align: center;
  padding: 4rem 0;
}

.spinner {
  width: 60px;
  height: 60px;
  border: 5px solid rgba(229, 9, 20, 0.2);
  border-top: 5px solid #e50914;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: auto;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .form-card {
    padding: 2rem;
  }

  .form-actions {
    flex-direction: column;
    gap: 1.5rem;
  }

  .button-primary {
    width: 100%;
  }
}
`]
})
export class CourseEditComponent implements OnInit {
  courseService = inject(CourseService);
  route = inject(ActivatedRoute);
  router = inject(Router);

  form = new FormGroup({
    title: new FormControl('', Validators.required),
    description: new FormControl('', Validators.required),
  });

  selectedFile: File | null = null;
  videoError: string | null = null;
  course: any;

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.courseService.getCourse(id).subscribe((course) => {
      this.course = course;
      this.form.patchValue({
        title: course.title,
        description: course.description,
      });
    });
  }

  onFileChange(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        this.videoError = 'Veuillez sélectionner un fichier vidéo valide';
        this.selectedFile = null;
        event.target.value = '';
      } else {
        this.selectedFile = file;
        this.videoError = null;
      }
    }
  }

  onSubmit() {
    if (this.form.valid) {
      const updates: any = {
        ...this.form.value,
        ...(this.selectedFile && { video: this.selectedFile }),
      };

      const id = Number(this.route.snapshot.paramMap.get('id'));
      this.courseService.updateCourse(id, updates).subscribe({
        next: () => this.router.navigate(['/course', id]),
        error: (err) => console.error('Échec de la mise à jour', err),
      });
    }
  }
}
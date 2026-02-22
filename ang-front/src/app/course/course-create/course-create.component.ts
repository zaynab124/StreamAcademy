import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CourseService } from '../services/course.service';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-course-create',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="container">
      <div class="form-card">
        <h2>Create a New Course</h2>

        @if (form.errors?.['creationFailed']) {
        <p class="form-error">{{ form.errors?.['creationFailed'] }}</p>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="title">Titre du cours</label>
            <input
              id="title"
              type="text"
              formControlName="title"
              [class.invalid]="
                form.controls['title'].invalid && form.controls['title'].touched
              "
              placeholder="Entrez le titre du cours"
            />
            @if (form.controls['title'].invalid &&
            form.controls['title'].touched) {
            <p class="error">Le titre est requis.</p>
            }
          </div>

          <div class="form-group">
            <label for="description">Description du cours</label>
            <textarea
              id="description"
              formControlName="description"
              [class.invalid]="
                form.controls['description'].invalid &&
                form.controls['description'].touched
              "
              placeholder="Décrivez le contenu du cours"
            ></textarea>
            @if (form.controls['description'].invalid &&
            form.controls['description'].touched) {
            <p class="error">La description est requise.</p>
            }
          </div>

          @if (isAdmin) {
          <div class="admin-section">
            <h3>Admin Details</h3>
            <div class="form-group">
              <label for="branch_id">Promotion</label>
              <input
                id="branch_id"
                type="number"
                formControlName="branch_id"
                [class.invalid]="
                  form.controls['branch_id'].invalid &&
                  form.controls['branch_id'].touched
                "
                placeholder="e.g., 1"
              />
              @if (form.controls['branch_id'].invalid &&
              form.controls['branch_id'].touched) { @if
              (form.controls['branch_id'].errors?.['required']) {
              <p class="error">L’ID de la promotion est requis.</p>
              } }
            </div>
            <div class="form-group">
              <label for="teacher_id">Professeur ID</label>
              <input
                id="teacher_id"
                type="number"
                formControlName="teacher_id"
                [class.invalid]="
                  form.controls['teacher_id'].invalid &&
                  form.controls['teacher_id'].touched
                "
                placeholder="e.g., 42"
              />
              @if (form.controls['teacher_id'].invalid &&
              form.controls['teacher_id'].touched) { @if
              (form.controls['teacher_id'].errors?.['required']) {
              <p class="error">L’ID de l’enseignant est requis.</p>
              } }
            </div>
          </div>
          }

          <div class="form-group">
            <label>Course Video</label>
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
                Choose Video
              </button>
              <span class="file-name">{{
                selectedFile?.name || 'No file chosen'
              }}</span>
            </div>
            @if (videoError) {
            <p class="error">{{ videoError }}</p>
            }
          </div>

          <button
            type="submit"
            class="button-primary"
            [disabled]="form.invalid || !selectedFile || !!videoError"
          >
            Créer un cours
          </button>
        </form>
        <a routerLink="/courses" class="link-subtle">Cancel</a>
      </div>
    </div>
  `,
  styles: [
    `
      @import url('https://fonts.googleapis.com/css2?family=Barlow:wght@300;400;500;600;700&display=swap');

      :host {
        font-family: 'Barlow', sans-serif;
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
        /* ── NETFLIX: fond sombre au lieu de beige ── */
        background-color: #141414;
        color: #ffffff;
        padding: 2rem;
        box-sizing: border-box;
      }

      .container {
        width: 100%;
        max-width: 650px;
        box-sizing: border-box;
        padding: 0 1rem;
      }

      /* ── NETFLIX: carte noire semi-transparente ── */
      .form-card {
        background: #1a1a1a;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
        padding: 3rem;
        width: 100%;
        box-sizing: border-box;
        text-align: center;
        transition: transform 0.3s ease, box-shadow 0.3s ease;
      }
      .form-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 18px 55px rgba(0, 0, 0, 0.75);
      }

      /* ── NETFLIX: titre blanc ── */
      h2 {
        color: #ffffff;
        font-size: 2.2rem;
        margin-bottom: 2.5rem;
        text-align: center;
        font-weight: 700;
        letter-spacing: -0.5px;
      }

      .form-group {
        margin-bottom: 2rem;
        text-align: left;
      }

      /* ── NETFLIX: labels gris clair ── */
      label {
        display: block;
        font-weight: 600;
        color: #b3b3b3;
        margin-bottom: 0.8rem;
        font-size: 0.95rem;
        letter-spacing: 0.3px;
      }

      /* ── NETFLIX: inputs gris foncé, texte blanc ── */
      input[type='text'],
      input[type='number'],
      textarea,
      select {
        width: 100%;
        padding: 1rem 1.2rem;
        border: 1.5px solid #333333;
        border-radius: 6px;
        font-size: 1rem;
        line-height: 1.5;
        box-sizing: border-box;
        background: #2a2a2a;
        color: #ffffff;
        font-family: 'Barlow', sans-serif;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      textarea {
        min-height: 180px;
        resize: vertical;
      }

      input::placeholder,
      textarea::placeholder {
        color: #666666;
        opacity: 1;
      }

      select {
        appearance: none;
        background-image: url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23b3b3b3%22%20d%3D%22M287%2C114.7L159.1%2C21.3c-5.3-4.2-12.9-4.2-18.2%2C0L5.4%2C114.7c-5.4%2C4.3-5.6%2C12.5-0.4%2C17.1l15.5%2C15.9c5%2C5.1%2C13.3%2C5.4%2C18.7%2C0.8l109-89.1l108.3%2C89.1c5.4%2C4.6%2C13.7%2C4.3%2C18.7-0.8l15.5-15.9C292.5%2C127.1%2C292.4%2C119%2C287%2C114.7z%22%2F%3E%3C%2Fsvg%3E');
        background-repeat: no-repeat;
        background-position: right 12px center;
        background-size: 10px auto;
        padding-right: 30px;
      }

      /* ── NETFLIX: focus rouge ── */
      input:focus,
      textarea:focus,
      select:focus {
        outline: none;
        border-color: #e50914;
        box-shadow: 0 0 0 3px rgba(229, 9, 20, 0.2);
        background: #333333;
      }

      /* Invalid state */
      input.invalid,
      textarea.invalid,
      select.invalid {
        border-color: #e50914;
        box-shadow: 0 0 0 3px rgba(229, 9, 20, 0.15);
      }

      /* ── NETFLIX: erreurs rouge ── */
      .error {
        color: #ff6b6b;
        font-size: 0.9rem;
        margin-top: 0.7rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 500;
      }

      .error::before {
        content: '⚠️';
        font-size: 1em;
      }

      button {
        padding: 1rem 2rem;
        border: none;
        border-radius: 6px;
        font-size: 1.05rem;
        font-weight: 600;
        font-family: 'Barlow', sans-serif;
        cursor: pointer;
        transition: all 0.2s ease;
        text-align: center;
      }

      /* ── NETFLIX: bouton principal rouge ── */
      .button-primary {
        background-color: #e50914;
        color: #ffffff;
        box-shadow: 0 4px 18px rgba(229, 9, 20, 0.35);
        margin-top: 2.5rem;
        width: 100%;
        max-width: 300px;
        display: block;
        margin-left: auto;
        margin-right: auto;
      }
      .button-primary:hover {
        background-color: #b20710;
        box-shadow: 0 6px 24px rgba(229, 9, 20, 0.5);
        transform: translateY(-2px);
      }
      .button-primary:active {
        box-shadow: 0 2px 8px rgba(229, 9, 20, 0.4);
        transform: translateY(0);
      }

      /* ── NETFLIX: bouton secondaire gris foncé ── */
      .button-secondary {
        background-color: rgba(109, 109, 110, 0.7);
        color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.15);
        padding: 0.8rem 1.5rem;
        font-size: 1rem;
        border-radius: 6px;
        flex-shrink: 0;
        backdrop-filter: blur(4px);
      }
      .button-secondary:hover {
        background-color: rgba(109, 109, 110, 0.95);
        border-color: rgba(255, 255, 255, 0.3);
      }

      /* ── NETFLIX: zone fichier ── */
      .file-input-container {
        display: flex;
        align-items: center;
        gap: 1.2rem;
        border: 1.5px dashed rgba(255, 255, 255, 0.15);
        border-radius: 6px;
        padding: 1rem 1.5rem;
        background-color: rgba(255, 255, 255, 0.03);
        transition: border-color 0.2s;
      }
      .file-input-container:hover {
        border-color: rgba(229, 9, 20, 0.4);
      }

      .file-name {
        color: #808080;
        font-size: 0.95rem;
        flex-grow: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      /* ── NETFLIX: section admin fond sombre ── */
      .admin-section {
        background: rgba(255, 255, 255, 0.04);
        border-radius: 8px;
        padding: 2rem;
        margin: 2.5rem 0;
        border: 1px solid rgba(255, 255, 255, 0.08);
      }
      .admin-section h3 {
        color: #e50914;
        font-size: 1.3rem;
        margin-bottom: 1.5rem;
        font-weight: 700;
        text-align: center;
        letter-spacing: 1px;
      }
      .admin-section .form-group {
        margin-bottom: 1.5rem;
      }

      /* ── NETFLIX: lien annuler gris ── */
      .link-subtle {
        display: block;
        text-align: center;
        color: #808080;
        margin-top: 1.8rem;
        text-decoration: none;
        font-size: 0.95rem;
        transition: color 0.2s ease;
      }
      .link-subtle:hover {
        color: #ffffff;
        text-decoration: underline;
      }

      /* Disabled */
      button:disabled {
        background: rgba(229, 9, 20, 0.25) !important;
        color: rgba(255, 255, 255, 0.4);
        cursor: not-allowed;
        box-shadow: none;
        transform: none;
      }

      /* ── NETFLIX: erreur formulaire ── */
      .form-error {
        color: #ff6b6b;
        background: rgba(229, 9, 20, 0.12);
        padding: 1.2rem 1.5rem;
        border-radius: 6px;
        margin-bottom: 2rem;
        text-align: center;
        font-weight: 600;
        border: 1px solid rgba(229, 9, 20, 0.35);
      }

      /* Responsive */
      @media (max-width: 768px) {
        :host { padding: 1rem; }
        .container { padding: 0; }
        .form-card { padding: 2rem 1.5rem; border-radius: 8px; }
        h2 { font-size: 1.9rem; margin-bottom: 1.8rem; }
        .form-group { margin-bottom: 1.5rem; }
        input[type='text'], input[type='number'], textarea, select {
          padding: 0.85rem 1rem;
        }
        .button-primary { padding: 0.9rem 1.5rem; font-size: 1rem; max-width: 100%; }
        .file-input-container { flex-direction: column; align-items: stretch; }
        .button-secondary { width: 100%; }
        .admin-section { padding: 1.5rem; margin: 2rem 0; }
      }

      @media (max-width: 500px) {
        .form-card { padding: 1.5rem 1rem; }
        h2 { font-size: 1.6rem; }
        input[type='text'], input[type='number'], textarea, select {
          padding: 0.75rem 0.9rem;
          font-size: 0.95rem;
        }
      }
    `,
  ],
})
export class CourseCreateComponent implements OnInit, OnDestroy {
  courseService = inject(CourseService);
  authService = inject(AuthService);
  router = inject(Router);

  isAdmin: boolean;

  constructor() {
    this.isAdmin = this.authService.hasRole('admin');
    this.form = new FormGroup({
      title: new FormControl('', Validators.required),
      description: new FormControl('', Validators.required),
      ...(this.isAdmin
        ? {
            branch_id: new FormControl<number | null>(null, Validators.required),
            teacher_id: new FormControl<number | null>(null, Validators.required),
          }
        : {}),
    });
  }

  form!: FormGroup;
  private subscriptions = new Subscription();
  selectedFile: File | null = null;
  videoError: string | null = null;

  ngOnInit() {}

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const fileSizeMb = file.size / 1024 / 1024;
      const maxFileSizeMb = 500;

      if (!file.type.startsWith('video/')) {
        this.selectedFile = null;
        this.videoError = 'Please select a valid video file.';
        if (input) input.value = '';
      } else if (fileSizeMb > maxFileSizeMb) {
        this.selectedFile = null;
        this.videoError = `File is too large (${fileSizeMb.toFixed(2)} MB). Maximum size is ${maxFileSizeMb} MB.`;
        if (input) input.value = '';
      } else {
        this.selectedFile = file;
        this.videoError = null;
      }
    } else {
      this.selectedFile = null;
      this.videoError = 'Please select a video file.';
    }
  }

  onSubmit() {
    this.form.markAllAsTouched();

    if (!this.selectedFile) {
      this.videoError = this.videoError || 'Please select a video file.';
    } else if (!this.videoError) {
      this.videoError = null;
    }

    this.form.setErrors(null);

    if (this.form.valid && this.selectedFile && !this.videoError) {
      const formData = this.form.getRawValue();

      const courseData = {
        title: formData.title,
        description: formData.description,
        video: this.selectedFile,
        branch_id: formData.branch_id || null,
        teacher_id: formData.teacher_id || null,
      };

      if (this.isAdmin) {
        courseData['branch_id'] = Number(formData.branch_id);
        courseData['teacher_id'] = Number(formData.teacher_id);
      }

      this.courseService.createCourse(courseData).subscribe({
        next: () => {
          this.router.navigate(['/course']);
        },
        error: (err) => {
          const errorMessage =
            err?.error?.message || 'Course creation failed. Please try again.';
          this.form.setErrors({ creationFailed: errorMessage });
        },
      });
    }
  }
}
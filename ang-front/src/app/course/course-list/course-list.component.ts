import {
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  signal,
  ViewChildren,
} from '@angular/core';
import { Course, CourseService } from '../services/course.service';
import { Router, RouterLink } from '@angular/router';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { AuthService } from '../../auth/services/auth.service';
import Hls from 'hls.js';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [RouterLink, NgIf, NgFor],
  template: `
    <div class="container">
      <header class="header">
        <h1>Cours</h1>
        <a
          *ngIf="canEdit()"
          [routerLink]="['/course', 'create']"
          class="create-button"
        >
          <svg class="plus-icon" viewBox="0 0 24 24">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
          </svg>
          Nouveau cours
        </a>
      </header>
      <div class="search-bar">
        <input
          type="text"
          placeholder="Rechercher cours..."
          (input)="searchCourses($event)"
        />
        <svg class="search-icon" viewBox="0 0 24 24">
          <path
            d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
          />
        </svg>
      </div>
      <div class="grid-container">
        <div
          *ngFor="let course of courseService.courses(); trackBy: trackById"
          class="course-card"
          (mouseenter)="onCardHover(course)"
          (mouseleave)="onCardLeave(course)"
          (click)="viewCourse(course.id)"
        >
          <div class="thumbnail-container">
            <img
              [src]="course.thumbnail || 'assets/default-thumbnail.jpg'"
              alt="Miniature du cours"
              class="thumbnail"
            />
            <div
              class="hover-video"
              [class.visible]="hoveredCourseId === course.id"
              *ngIf="!isMobile"
            >
              <video
                #videoPlayer
                muted
                playsinline
                (canplay)="handleVideoCanPlay(course.id)"
                [hidden]="!playingVideos[course.id]"
              >
                <source
                  [src]="course.hls_url"
                  type="application/vnd.apple.mpegurl"
                />
              </video>
              <div
                class="loader"
                *ngIf="
                  hoveredCourseId === course.id && !playingVideos[course.id]
                "
              >
                Chargement...
              </div>
            </div>
          </div>

          <div class="course-info">
            <h3 class="title">{{ course.title }}</h3>
            <div class="meta">
              <span class="teacher">{{
                getTeacherName(course.teacher_id)
              }}</span>
              <span class="views">{{ course.views || 0 }} vues</span>
              <span class="likes">{{ course.like_count || 0 }} J'aime</span>
            </div>

            <div *ngIf="canEdit()" class="admin-actions">
              <a
                [routerLink]="['/course', course.id, 'edit']"
                class="button-edit"
                (click)="$event.stopPropagation()"
              >
                Modifier
              </a>
              <button
                (click)="deleteCourse(course.id); $event.stopPropagation()"
                class="button-delete"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>
      <!-- Contrôles de pagination -->
      <div class="pagination-controls" *ngIf="totalPages > 1">
        <button
          (click)="prevPage()"
          [disabled]="currentPage === 1"
          class="pagination-button prev"
        >
          Précédent
        </button>

        <span class="pagination-status">
          Page {{ currentPage }} sur {{ totalPages }}
          <span class="pagination-total">{{ paginationStatus }}</span>
        </span>

        <button
          (click)="nextPage()"
          [disabled]="currentPage === totalPages"
          class="pagination-button next"
        >
          Suivant
        </button>
      </div>
      <div *ngIf="courseService.loading()" class="loading-spinner">
        <div class="spinner"></div>
        <p>Chargement des cours...</p>
      </div>

      <div *ngIf="courseService.error()" class="error-message">
        <svg class="warning-icon" viewBox="0 0 24 24">
          <path
            d="M12 2L1 21h22L12 2zm0 4l7.53 13H4.47L12 6zm-1 4v4h2v-4h-2zm0 6v2h2v-2h-2z"
          />
        </svg>
      </div>

      <div
        *ngIf="!courseService.loading() && courseService.courses().length === 0"
        class="empty-state"
      >
        <svg class="empty-icon" viewBox="0 0 24 24">
          <path
            d="M12 5.9c1.16 0 2.1.94 2.1 2.1s-.94 2.1-2.1 2.1S9.9 9.16 9.9 8s.94-2.1 2.1-2.1M12 4C9.79 4 8 5.79 8 8s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 9c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4z"
          />
        </svg>
        <h3>Aucun cours trouvé</h3>
        <a
          *ngIf="canEdit()"
          [routerLink]="['/course', 'create']"
          class="button-primary"
        >
          Créer le premier cours
        </a>
      </div>
    </div>
  `,
  /* Inside your @Component decorator's styles: [...] */
  styles: [
  `
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

    :host {
      font-family: 'Poppins', sans-serif;
      background: linear-gradient(135deg, #0f0f0f, #1a0000);
      color: #ffffff;
      min-height: 100vh;
      display: block;
    }

    .container {
      padding: 2rem;
      max-width: 1600px;
      margin: 0 auto;
    }

    /* HEADER */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2.5rem;
    }

    h1 {
      font-size: 2.5rem;
      font-weight: 700;
      background: linear-gradient(90deg, #ff0000, #ff4d4d);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    /* SEARCH BAR */
    .search-bar {
      position: relative;
      margin: 2rem auto;
      max-width: 600px;
    }

    .search-bar input {
      width: 100%;
      padding: 0.9rem 1.5rem 0.9rem 2.8rem;
      border-radius: 8px;
      border: 1px solid #ff0000;
      background: #1a1a1a;
      color: white;
      font-size: 1rem;
      transition: 0.3s;
    }

    .search-bar input:focus {
      outline: none;
      box-shadow: 0 0 12px rgba(255, 0, 0, 0.6);
      border-color: #ff4d4d;
    }

    .search-icon {
      position: absolute;
      left: 0.8rem;
      top: 50%;
      transform: translateY(-50%);
      width: 1.2rem;
      height: 1.2rem;
      fill: #ff4d4d;
    }

    /* CREATE BUTTON */
    .create-button {
      padding: 0.9rem 1.8rem;
      background: linear-gradient(90deg, #cc0000, #ff0000);
      color: white;
      border-radius: 8px;
      font-weight: 600;
      text-decoration: none;
      box-shadow: 0 4px 15px rgba(255, 0, 0, 0.4);
      transition: 0.3s;
    }

    .create-button:hover {
      transform: translateY(-3px);
      box-shadow: 0 6px 25px rgba(255, 0, 0, 0.7);
    }

    /* GRID */
    .grid-container {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 2rem;
    }

    /* CARD */
    .course-card {
      background: #1a1a1a;
      border-radius: 12px;
      overflow: hidden;
      cursor: pointer;
      transition: 0.4s;
      border: 1px solid rgba(255, 0, 0, 0.2);
    }

    .course-card:hover {
      transform: translateY(-10px);
      box-shadow: 0 10px 30px rgba(255, 0, 0, 0.6);
      border-color: #ff0000;
    }

    .thumbnail-container {
      position: relative;
      padding-top: 56.25%;
      background: #000;
    }

    .thumbnail {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .course-info {
      padding: 1.5rem;
    }

    .title {
      font-size: 1.2rem;
      font-weight: 600;
      margin-bottom: 0.8rem;
      color: #ff4d4d;
    }

    .meta {
      font-size: 0.9rem;
      color: #cccccc;
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
    }

    /* ADMIN BUTTONS */
    .admin-actions {
      margin-top: 1rem;
      display: flex;
      gap: 0.8rem;
    }

    .button-edit {
      background: transparent;
      border: 1px solid #ff4d4d;
      color: #ff4d4d;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      transition: 0.3s;
    }

    .button-edit:hover {
      background: #ff4d4d;
      color: black;
    }

    .button-delete {
      background: #990000;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      transition: 0.3s;
    }

    .button-delete:hover {
      background: #ff0000;
      box-shadow: 0 0 10px rgba(255, 0, 0, 0.8);
    }

    /* PAGINATION */
    .pagination-controls {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1.5rem;
      margin: 3rem 0;
    }

    .pagination-button {
      padding: 0.7rem 1.5rem;
      border-radius: 6px;
      border: 1px solid #ff0000;
      background: transparent;
      color: #ff4d4d;
      font-weight: 600;
      cursor: pointer;
      transition: 0.3s;
    }

    .pagination-button:hover:not([disabled]) {
      background: #ff0000;
      color: black;
      box-shadow: 0 0 12px rgba(255, 0, 0, 0.7);
    }

    .pagination-button[disabled] {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .pagination-status {
      color: #cccccc;
    }

    /* LOADING */
    .loading-spinner {
      text-align: center;
      padding: 3rem;
      color: #ff4d4d;
    }

    .spinner {
      width: 50px;
      height: 50px;
      border: 5px solid rgba(255, 0, 0, 0.2);
      border-top: 5px solid #ff0000;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    /* EMPTY STATE */
    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      background: #1a1a1a;
      border-radius: 12px;
      border: 1px solid rgba(255, 0, 0, 0.3);
    }

    .empty-state h3 {
      color: #ff4d4d;
      margin-bottom: 1rem;
    }

    .button-primary {
      padding: 1rem 2rem;
      background: linear-gradient(90deg, #cc0000, #ff0000);
      color: white;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      transition: 0.3s;
    }

    .button-primary:hover {
      box-shadow: 0 0 20px rgba(255, 0, 0, 0.7);
      transform: translateY(-3px);
    }
`]
})
export class CourseListComponent implements OnInit, OnDestroy {
  courseService = inject(CourseService);
  router = inject(Router);
  authService = inject(AuthService);
  hoveredCourseId: number | null = null;
  hoverTimeout: any;
  isMobile = false;

  itemsPerPage = 8;

  @ViewChildren('videoPlayer') videoPlayers!: QueryList<
    ElementRef<HTMLVideoElement>
  >;
  playingVideos: { [key: number]: boolean } = {};
  private hlsInstances: { [key: number]: Hls } = {};
  searchTerm = signal<string>('');
  private searchDebounce?: any;

  searchCourses(event: Event) {
    clearTimeout(this.searchDebounce);
    const term = (event.target as HTMLInputElement).value;
    this.searchTerm.set(term);

    // Debounce search by 300ms
    this.searchDebounce = setTimeout(() => {
      this.courseService
        .loadCourses(1, this.itemsPerPage, { search: term })
        .subscribe();
    }, 300);
  }
  ngOnInit() {
    this.courseService.loadCourses(1, this.itemsPerPage).subscribe();

    this.checkMobile();
  }
  get currentPage() {
    return this.courseService.currentPage();
  }

  get totalPages() {
    return this.courseService.totalPages();
  }

  get totalItems() {
    return this.courseService.totalItems();
  }

  nextPage() {
    this.courseService
      .loadCourses(this.currentPage + 1, this.itemsPerPage)
      .subscribe();
  }

  prevPage() {
    this.courseService
      .loadCourses(this.currentPage - 1, this.itemsPerPage)
      .subscribe();
  }

  loadCourses() {
    this.courseService
      .loadCourses(this.currentPage, this.itemsPerPage)
      .subscribe();
  }

  // Update template bindings
  get paginationStatus() {
    const start = (this.currentPage - 1) * this.itemsPerPage + 1;
    const end = Math.min(this.currentPage * this.itemsPerPage, this.totalItems);
    return `Affichage de ${start} à ${end} sur ${this.totalItems} cours`;
  }

  trackById(index: number, course: Course) {
    return course.id;
  }

  onCardHover(course: Course) {
    if (this.isMobile) return;
    this.hoveredCourseId = course.id;
    this.playingVideos[course.id] = false;
    clearTimeout(this.hoverTimeout);
    this.hoverTimeout = setTimeout(() => this.startHoverVideo(course), 500);
  }

  private startHoverVideo(course: Course) {
    const videoRef = this.getVideoElement(course.id);
    if (!videoRef || this.hlsInstances[course.id]) return;
    const videoEl = videoRef.nativeElement;
    if (Hls.isSupported()) {
      const hls = new Hls();
      this.hlsInstances[course.id] = hls;
      hls.loadSource(course.hls_url);
      hls.attachMedia(videoEl);
      hls.on(Hls.Events.MANIFEST_PARSED, () => videoEl.play().catch(() => {}));
    } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.src = course.hls_url;
      videoEl.play().catch(() => {});
    }
  }

  onCardLeave(course: Course) {
    clearTimeout(this.hoverTimeout);
    const id = course.id;
    this.hoveredCourseId = null;
    const videoRef = this.getVideoElement(id);
    if (videoRef) {
      const videoEl = videoRef.nativeElement;
      videoEl.pause();
      videoEl.currentTime = 0;
      if (this.hlsInstances[id]) {
        this.hlsInstances[id].destroy();
        delete this.hlsInstances[id];
      }
    }
    delete this.playingVideos[id];
  }

  handleVideoCanPlay(courseId: number) {
    this.playingVideos[courseId] = true;
  }

  ngOnDestroy() {
    Object.values(this.hlsInstances).forEach((hls) => hls.destroy());
    this.videoPlayers.forEach((video) => {
      video.nativeElement.pause();
      video.nativeElement.src = '';
    });
  }

  private getVideoElement(courseId: number) {
    return this.videoPlayers.find(
      (_, i) => this.courseService.courses()[i]?.id === courseId
    );
  }

  checkMobile() {
    this.isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );
  }

  getTeacherName(teacherId: number) {
    return `Enseignant ${teacherId}`;
  }

  viewCourse(courseId: number) {
    this.router.navigate(['/course', courseId]);
  }

  canEdit(): boolean {
    return this.authService.hasRole(['teacher', 'admin']);
  }

  deleteCourse(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce cours ?')) {
      this.courseService.deleteCourse(id).subscribe();
    }
  }
}
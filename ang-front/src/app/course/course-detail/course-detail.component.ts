import {
  Component, inject, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService, Course, Comment } from '../services/course.service';
import { PlaylistService } from '../../playlist/services/playlist.service';
import { NgIf, NgFor, DatePipe, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Hls from 'hls.js';
import { AuthService } from '../../auth/services/auth.service';
import { HttpClient } from '@angular/common/http';
import {
  catchError, filter, forkJoin, map, Observable, of,
  Subject, switchMap, take, takeUntil, tap,
} from 'rxjs';
import { timeout } from 'rxjs/operators';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule, CommonModule],
  template: `

    <!-- LOADING -->
    <ng-template #loadingFull>
      <div class="loading-screen">
        <div class="loading-ring"></div>
        <p class="loading-label">Chargement du cours...</p>
      </div>
    </ng-template>

    <ng-container *ngIf="!course">
      <ng-container *ngTemplateOutlet="loadingFull"></ng-container>
    </ng-container>

    <div class="shell" *ngIf="course">

      <!-- ═══ VIDEO PLAYER (standalone, no overlay on top) ═══ -->
      <div class="player-wrap">
        <video #videoPlayer controls class="main-video" playsinline>
          <source [src]="course.hls_url" type="application/vnd.apple.mpegurl"/>
          Votre navigateur ne supporte pas HLS.
        </video>
      </div>

      <!-- ═══ COURSE INFO BELOW VIDEO ═══ -->
      <div class="page">

        <!-- Title + actions row -->
        <div class="info-row">
          <div class="info-left">
            <h1 class="course-title">{{ course.title }}</h1>
            <p class="course-desc">{{ course.description }}</p>
          </div>
          <div class="info-actions">
            <ng-container *ngIf="canEdit()">
              <a [routerLink]="['/course', course.id, 'edit']" class="btn btn-ghost">✏️ Modifier</a>
            </ng-container>
            <button (click)="toggleLike()" class="btn btn-like" [class.liked]="isLiked">
              {{ isLiked ? '❤️' : '🤍' }} {{ course.like_count || 0 }}
            </button>
            <button (click)="addToPlaylist()" class="btn btn-cta">📁 Playlist</button>
          </div>
        </div>

        <!-- Meta chips -->
        <div class="meta-strip">
          <div class="meta-tag">
            <span class="meta-key">Enseignant</span>
            <span class="meta-val">{{ course.teacher_id }}</span>
          </div>
          <div class="meta-tag">
            <span class="meta-key">Agence</span>
            <span class="meta-val">{{ course.branch_id }}</span>
          </div>
          <div class="meta-tag">
            <span class="meta-key">Créé</span>
            <span class="meta-val">{{ course.created_at | date:'mediumDate' }}</span>
          </div>
          <div class="meta-tag">
            <span class="meta-key">Màj</span>
            <span class="meta-val">{{ course.updated_at | date:'mediumDate' }}</span>
          </div>
        </div>

        <!-- Playlist picker -->
        <div *ngIf="showPlaylistSelect" class="picker-bar">
          <span class="picker-label">Ajouter à :</span>
          <div *ngIf="playlistService.loading()" class="pulsedot"></div>
          <ng-template [ngIf]="!playlistService.loading()">
            <select [(ngModel)]="selectedPlaylistId" class="picker-select">
              <option *ngFor="let pl of playlistService.playlists()" [value]="pl.id">{{ pl.name }}</option>
            </select>
            <button (click)="confirmAdd()" class="btn btn-cta sm">Confirmer</button>
            <button (click)="cancelAdd()" class="btn btn-flat sm">Annuler</button>
          </ng-template>
        </div>

        <!-- Two-column body -->
        <div class="body-grid">

          <!-- COMMENTS -->
          <section class="comments-panel">
            <header class="panel-head">
              <h2 class="panel-title">💬 Commentaires</h2>
              <span class="pill">{{ comments.length }}</span>
            </header>

            <div class="comment-feed" *ngIf="comments.length; else noComments">
              <article *ngFor="let c of comments" class="comment-item">
                <div class="comment-bar">
                  <span class="c-email">{{ c.user_email }}</span>
                  <span class="c-date">{{ c.created_at | date:'d MMM y' }}</span>
                  <button *ngIf="c.user_id === currentUserId"
                    (click)="deleteComment(c.id)" class="c-del">✕</button>
                </div>
                <p class="c-body">{{ c.text }}</p>
              </article>
            </div>
            <ng-template #noComments>
              <div class="empty-state">
                <p>Aucun commentaire — soyez le premier !</p>
              </div>
            </ng-template>

            <div class="composer">
              <textarea [(ngModel)]="newCommentText"
                placeholder="Partagez votre avis..."
                rows="3" class="composer-textarea"></textarea>
              <button (click)="submitComment()" class="btn btn-cta w100">Publier</button>
            </div>
          </section>

          <!-- SIDEBAR -->
          <aside class="sidebar">
            <header class="panel-head">
              <h2 class="panel-title">{{ playlistId ? '📋 Playlist' : '🎯 Recommandés' }}</h2>
            </header>

            <div *ngIf="playlistId; else recsBlock">
              <div *ngIf="playlistLoading" class="sidebar-spin"><div class="pulsedot"></div></div>
              <div *ngIf="!playlistLoading">
                <a *ngFor="let c of playlistCourses" class="side-card"
                  [routerLink]="['/course', c.id]" [queryParams]="{ playlistId: playlistId }">
                  <div class="side-thumb"
                    [style.backgroundImage]="'url(' + (c.thumbnail || 'assets/default-thumbnail.jpg') + ')'">
                  </div>
                  <div class="side-info">
                    <p class="side-title">{{ c.title }}</p>
                    <p class="side-stats">{{ c.views||0 }} vues · {{ c.like_count||0 }} ❤️</p>
                  </div>
                </a>
                <p class="empty-inline" *ngIf="!playlistCourses.length">Aucun cours.</p>
              </div>
            </div>

            <ng-template #recsBlock>
              <div *ngIf="recsLoading" class="sidebar-spin"><div class="pulsedot"></div></div>
              <div *ngIf="!recsLoading">
                <a *ngFor="let c of recommendedCourses" class="side-card" [routerLink]="['/course', c.id]">
                  <div class="side-thumb" [style.backgroundImage]="'url(' + c.thumbnail + ')'"></div>
                  <div class="side-info">
                    <p class="side-title">{{ c.title }}</p>
                    <p class="side-stats">{{ c.views||0 }} vues · {{ c.like_count||0 }} ❤️</p>
                  </div>
                </a>
                <p class="empty-inline" *ngIf="!recommendedCourses.length">📭 Aucune recommandation.</p>
              </div>
            </ng-template>
          </aside>

        </div>
      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;500;600&family=Mulish:wght@300;400;500;600;700&display=swap');

    :host {
      --r:     #e50914;
      --r2:    #b20710;
      --rglow: rgba(229,9,20,0.2);
      --bg:    #111111;
      --card:  #1a1a1a;
      --card2: #222222;
      --line:  rgba(255,255,255,0.06);
      --txt:   #e0e0e0;
      --muted: #555555;
      --fh:    'Oswald', sans-serif;
      --fb:    'Mulish', sans-serif;
      display: block;
      font-family: var(--fb);
      background: var(--bg);
      color: var(--txt);
      min-height: 100vh;
    }

    /* ── LOADING ── */
    .loading-screen {
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      min-height: 100vh; gap: 1.5rem;
    }
    .loading-ring {
      width: 50px; height: 50px;
      border: 3px solid rgba(229,9,20,0.15);
      border-top-color: var(--r); border-radius: 50%;
      animation: spin 0.9s linear infinite;
    }
    .loading-label {
      font-family: var(--fh); font-size: 1.2rem;
      letter-spacing: 0.1em; color: var(--muted); font-weight: 300;
    }

    /* ── SHELL ── */
    .shell { display: block; }

    /* ── VIDEO PLAYER — standalone block, nothing overlapping it ── */
    .player-wrap {
      width: 100%;
      background: #000;
      /* NO position:relative, NO overflow:hidden — let the video breathe */
      line-height: 0; /* removes gap under video */
    }
    .main-video {
      width: 100%;
      height: auto;            /* natural 16:9 from the stream */
      max-height: 82vh;
      display: block;
      object-fit: contain;     /* never cropped */
      background: #000;
    }

    /* ── PAGE CONTENT ── */
    .page {
      max-width: 1280px; margin: 0 auto; padding: 0 3% 5rem;
    }

    /* Info row */
    .info-row {
      display: flex; align-items: flex-start;
      justify-content: space-between; gap: 1.5rem;
      padding: 1.6rem 0 1rem;
    }
    .info-left { flex: 1; min-width: 0; }

    .course-title {
      font-family: var(--fh);
      font-size: clamp(1.6rem, 3.5vw, 2.8rem);
      font-weight: 500; letter-spacing: 0.05em;
      line-height: 1.1; margin: 0 0 0.5rem; color: #fff;
    }
    .course-desc {
      font-size: 0.92rem; font-weight: 300; color: #777;
      line-height: 1.65; margin: 0; max-width: 640px;
      display: -webkit-box; -webkit-line-clamp: 3;
      -webkit-box-orient: vertical; overflow: hidden;
    }

    .info-actions {
      display: flex; flex-direction: column;
      gap: 0.5rem; flex-shrink: 0; min-width: 130px;
    }

    /* Meta strip */
    .meta-strip {
      display: flex; gap: 0.55rem; flex-wrap: wrap;
      padding-bottom: 1.1rem;
      border-bottom: 1px solid var(--line); margin-bottom: 1.3rem;
    }
    .meta-tag {
      display: inline-flex; align-items: center; gap: 0.45rem;
      background: var(--card2); border: 1px solid var(--line);
      border-radius: 4px; padding: 0.26rem 0.7rem;
    }
    .meta-key {
      font-size: 0.63rem; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.09em; color: var(--r);
    }
    .meta-val { font-size: 0.78rem; font-weight: 500; color: #bbb; }

    /* Picker bar */
    .picker-bar {
      display: flex; align-items: center; gap: 0.8rem; flex-wrap: wrap;
      background: var(--card); border: 1px solid rgba(229,9,20,0.25);
      border-radius: 6px; padding: 0.75rem 1.1rem; margin-bottom: 1.3rem;
    }
    .picker-label { font-size: 0.78rem; font-weight: 700; color: var(--muted); flex-shrink: 0; }
    .picker-select {
      flex: 1; min-width: 150px; background: var(--card2);
      border: 1px solid #2e2e2e; border-radius: 4px; color: var(--txt);
      font-family: var(--fb); font-size: 0.86rem; padding: 0.45rem 0.8rem; appearance: none;
    }
    .picker-select:focus { outline: none; border-color: var(--r); }

    /* Body grid */
    .body-grid {
      display: grid; grid-template-columns: 1fr 300px;
      gap: 1.5rem; align-items: start;
    }

    /* Panel shared */
    .panel-head {
      display: flex; align-items: center; gap: 0.7rem;
      margin-bottom: 1rem; padding-bottom: 0.8rem;
      border-bottom: 2px solid var(--r);
    }
    .panel-title {
      font-family: var(--fh); font-size: 1.25rem; font-weight: 400;
      letter-spacing: 0.1em; margin: 0; color: #fff;
    }
    .pill {
      background: rgba(229,9,20,0.15); color: var(--r);
      border: 1px solid rgba(229,9,20,0.3); border-radius: 100px;
      padding: 1px 9px; font-size: 0.7rem; font-weight: 700;
    }

    /* Comments */
    .comments-panel {
      background: var(--card); border: 1px solid var(--line);
      border-radius: 8px; padding: 1.4rem 1.6rem;
    }
    .comment-feed {
      display: flex; flex-direction: column; gap: 0.65rem;
      max-height: 440px; overflow-y: auto;
      margin-bottom: 1.2rem; padding-right: 4px;
    }
    .comment-feed::-webkit-scrollbar { width: 2px; }
    .comment-feed::-webkit-scrollbar-thumb { background: #282828; border-radius: 2px; }
    .comment-item {
      background: var(--card2); border: 1px solid var(--line);
      border-radius: 6px; padding: 0.8rem 0.95rem; transition: border-color 0.15s;
    }
    .comment-item:hover { border-color: rgba(229,9,20,0.2); }
    .comment-bar { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.45rem; }
    .c-email { font-size: 0.76rem; font-weight: 700; color: var(--r); }
    .c-date  { font-size: 0.66rem; color: var(--muted); flex: 1; }
    .c-del {
      background: none; border: none; color: #383838; font-size: 0.68rem;
      cursor: pointer; padding: 0.12rem 0.36rem; border-radius: 3px;
      transition: color 0.15s, background 0.15s;
    }
    .c-del:hover { color: var(--r); background: rgba(229,9,20,0.1); }
    .c-body { margin: 0; font-size: 0.86rem; font-weight: 300; line-height: 1.65; color: #aaa; }
    .empty-state {
      display: flex; align-items: center; justify-content: center;
      padding: 2rem; color: var(--muted); font-size: 0.88rem; margin-bottom: 1rem;
    }
    .composer {
      border-top: 1px solid var(--line); padding-top: 1rem;
      display: flex; flex-direction: column; gap: 0.6rem;
    }
    .composer-textarea {
      width: 100%; background: var(--card2); border: 1.5px solid #252525;
      border-radius: 6px; color: var(--txt); font-family: var(--fb);
      font-size: 0.86rem; font-weight: 300; padding: 0.8rem 0.95rem;
      resize: vertical; box-sizing: border-box; transition: border-color 0.2s, box-shadow 0.2s;
    }
    .composer-textarea::placeholder { color: #2e2e2e; }
    .composer-textarea:focus {
      outline: none; border-color: var(--r);
      box-shadow: 0 0 0 3px rgba(229,9,20,0.07);
    }

    /* Sidebar */
    .sidebar {
      background: var(--card); border: 1px solid var(--line);
      border-radius: 8px; padding: 1.2rem;
      position: sticky; top: 1rem;
      max-height: calc(100vh - 2rem); overflow-y: auto;
    }
    .sidebar::-webkit-scrollbar { width: 2px; }
    .sidebar::-webkit-scrollbar-thumb { background: #1e1e1e; border-radius: 2px; }
    .side-card {
      display: flex; gap: 0.6rem; align-items: center; padding: 0.5rem;
      border-radius: 5px; background: var(--card2); border: 1px solid var(--line);
      margin-bottom: 0.5rem; text-decoration: none;
      transition: background 0.15s, border-color 0.15s, transform 0.15s;
    }
    .side-card:hover {
      background: rgba(229,9,20,0.06); border-color: rgba(229,9,20,0.2); transform: translateX(3px);
    }
    .side-thumb {
      width: 76px; height: 43px; border-radius: 3px; background: #222;
      background-size: cover; background-position: center; flex-shrink: 0;
    }
    .side-info { flex: 1; min-width: 0; }
    .side-title {
      margin: 0 0 0.18rem; font-size: 0.76rem; font-weight: 600; color: #d4d4d4;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .side-stats { margin: 0; font-size: 0.66rem; color: var(--muted); font-weight: 300; }
    .empty-inline { text-align: center; color: var(--muted); font-size: 0.82rem; padding: 1rem 0; }
    .sidebar-spin { display: flex; justify-content: center; padding: 1rem 0; }

    /* Buttons */
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      padding: 0.52rem 1.1rem; border: none; border-radius: 4px;
      font-size: 0.84rem; font-weight: 700; font-family: var(--fb);
      cursor: pointer; transition: all 0.18s ease;
      text-decoration: none; white-space: nowrap;
    }
    .btn.sm   { padding: 0.4rem 0.85rem; font-size: 0.78rem; }
    .btn.w100 { width: 100%; }
    .btn-cta  { background: var(--r); color: #fff; box-shadow: 0 3px 14px var(--rglow); }
    .btn-cta:hover { background: var(--r2); transform: translateY(-1px); }
    .btn-flat { background: transparent; color: #666; border: 1px solid #2a2a2a; }
    .btn-flat:hover { color: #bbb; border-color: #444; }
    .btn-ghost { background: rgba(255,255,255,0.07); color: #bbb; border: 1px solid rgba(255,255,255,0.12); }
    .btn-ghost:hover { background: rgba(255,255,255,0.13); color: #fff; }
    .btn-like { background: transparent; color: #bbb; border: 1.5px solid rgba(229,9,20,0.3); border-radius: 4px; }
    .btn-like:hover, .btn-like.liked { border-color: var(--r); background: rgba(229,9,20,0.1); color: #fff; }

    /* Pulse dot */
    .pulsedot {
      width: 8px; height: 8px; background: var(--r); border-radius: 50%;
      animation: pulsedot 1.2s ease-in-out infinite;
    }
    @keyframes pulsedot {
      0%, 100% { transform: scale(0.55); opacity: 0.35; }
      50%       { transform: scale(1);    opacity: 1; }
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Responsive */
    @media (max-width: 1024px) {
      .body-grid { grid-template-columns: 1fr; }
      .sidebar { position: static; max-height: none; order: -1; }
    }
    @media (max-width: 768px) {
      .info-row { flex-direction: column; gap: 1rem; padding: 1.2rem 0 0.8rem; }
      .info-actions { flex-direction: row; flex-wrap: wrap; min-width: unset; }
      .info-actions .btn { flex: 1; min-width: 80px; }
      .course-title { font-size: 1.5rem; }
      .page { padding: 0 3% 3rem; }
    }
    @media (max-width: 480px) {
      .body-grid { gap: 1rem; }
      .comments-panel, .sidebar { padding: 1rem; }
      .side-thumb { width: 62px; height: 36px; }
    }
  `],
})
export class CourseDetailComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;
  course: Course | null = null;
  showPlaylistSelect = false;
  selectedPlaylistId?: number;
  comments: Comment[] = [];
  newCommentText = '';
  isLiked = false;
  currentUserId?: number;
  private hls: Hls | null = null;
  private videoInitialized = false;
  private watchedSeconds = 0;
  private progressInterval: any = null;
  showCreatePlaylistPrompt = false;
  recommendedCourses: Course[] = [];
  recsLoading = true;
  private http = inject(HttpClient);

  private courseService = inject(CourseService);
  public playlistService = inject(PlaylistService);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();
  playlistId: number | null = null;
  playlistCourses: Course[] = [];
  playlistLoading = false;

  ngOnInit(): void {
    this.currentUserId = this.authService.currentUser?.id;
    this.route.paramMap.pipe(
      takeUntil(this.destroy$),
      switchMap((params: { get: (arg0: string) => any }) => this.loadCourseData(Number(params.get('id'))))
    ).subscribe({
      next: (course: Course | null) => {
        if (course) {
          this.course = course;
          this.initializeVideoPlayer();
          if (course.id) { this.loadComments(course.id); this.trackViewAndCheckLikes(course.id); }
        }
      },
      error: (err: any) => console.error('Failed to load course', err),
    });
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe((params: { [x: string]: any }) => {
      this.playlistId = params['playlistId'] ? Number(params['playlistId']) : null;
      if (this.playlistId) { this.loadPlaylistCourses(); } else { this.loadRecommendations(); }
    });
  }

  private loadCourseData(courseId: number): Observable<Course> {
    return this.courseService.getCourse(courseId).pipe(
      filter((course: Course | null): course is Course => course !== null),
      tap((course: Course) => {
        this.course = course;
        this.initializeVideoPlayer();
        if (course?.id) { this.loadComments(course.id); this.trackViewAndCheckLikes(course.id); }
      }),
      takeUntil(this.destroy$)
    );
  }

  private checkRecommendations(): void {
    this.route.queryParams.pipe(takeUntil(this.destroy$), take(1)).subscribe((params: any) => {
      if (!params['playlistId']) this.loadRecommendations();
    });
  }

  private loadPlaylistCourses(): void {
    if (!this.playlistId) return;
    this.playlistLoading = true;
    this.playlistService.getPlaylistById(this.playlistId).pipe(
      switchMap((playlist: { courses: any[] }) => {
        const reqs = (playlist.courses || []).map((e: any) =>
          this.courseService.getCourse(e.id).pipe(catchError(() => of(null))));
        return forkJoin(reqs);
      })
    ).subscribe({
      next: (courses: any[]) => { this.playlistCourses = courses.filter(Boolean) as Course[]; this.playlistLoading = false; },
      error: (err: any) => { console.error(err); this.playlistLoading = false; },
    });
  }

  ngAfterViewChecked(): void {
    if (this.course && !this.videoInitialized && this.videoPlayer) {
      this.initializeVideoPlayer(); this.videoInitialized = true;
    }
  }

  private initializeVideoPlayer(): void {
    if (!this.course?.hls_url || !this.videoPlayer) return;
    if (this.hls) { this.hls.destroy(); this.hls = null; }
    if (Hls.isSupported()) {
      this.hls = new Hls();
      this.hls.loadSource(this.course.hls_url);
      this.hls.attachMedia(this.videoPlayer.nativeElement);
      this.hls.on(Hls.Events.MANIFEST_PARSED, () => this.videoPlayer.nativeElement.play().catch(console.error));
    } else if (this.videoPlayer.nativeElement.canPlayType('application/vnd.apple.mpegurl')) {
      this.videoPlayer.nativeElement.src = this.course.hls_url;
    }
    this.videoInitialized = true;

    // ── TRACKING DE PROGRESSION ──
    const video = this.videoPlayer.nativeElement;

    // Met à jour watchedSeconds à chaque seconde regardée
    video.addEventListener('timeupdate', () => {
      this.watchedSeconds = Math.floor(video.currentTime);
    });

    // Envoie la progression toutes les 10 secondes
    this.progressInterval = setInterval(() => {
      this.sendWatchProgress();
    }, 10000);
  }

  private trackViewAndCheckLikes(courseId: number): void {
    this.courseService.trackCourseView(courseId).pipe(takeUntil(this.destroy$)).subscribe();
    if (this.currentUserId) {
      this.courseService.checkLikeStatus(courseId).pipe(takeUntil(this.destroy$)).subscribe({
        next: (s: { is_liked: boolean; like_count: number }) => {
          this.isLiked = s.is_liked;
          if (this.course) this.course.like_count = s.like_count;
        },
        error: (err: any) => console.error(err),
      });
    }
  }

  private loadRecommendations(): void {
    if (!this.currentUserId) { this.recommendedCourses = []; this.recsLoading = false; return; }
    this.recsLoading = true;
    this.http.get<{ recommendations: number[] }>('/analytics/recommendations/' + this.currentUserId).pipe(
      switchMap((r: { recommendations: number[] }) => {
        const ids = r.recommendations || [];
        if (!ids.length) return this.courseService.getRandomCourses().pipe(catchError(() => of([] as number[])));
        return of(ids);
      }),
      switchMap((ids: any[]) => {
        if (!ids.length) return of([] as Course[]);
        return forkJoin(ids.map((id: number) =>
          this.courseService.getCourse(id).pipe(catchError(() => of(null)), timeout(5000))
        )).pipe(map((cs: any[]) => cs.filter(Boolean) as Course[]));
      }),
      catchError(() => of([] as Course[]))
    ).subscribe({
      next: (courses: Course[]) => { this.recommendedCourses = courses; this.recsLoading = false; },
      error: () => { this.recommendedCourses = []; this.recsLoading = false; },
    });
  }

  canEdit(): boolean {
    const user = this.authService.currentUser;
    if (!user || !this.course) return false;
    return this.authService.hasRole('admin') ||
      (this.authService.hasRole('teacher') && user.id === this.course.teacher_id);
  }


  private sendWatchProgress(): void {
    if (!this.course?.id || this.watchedSeconds <= 0) return;
    this.http.post(`/courses/${this.course.id}/progress`, {
      watched_seconds: this.watchedSeconds
    }).subscribe({
      error: (err) => console.error('Progress save failed:', err)
    });
  }

  ngOnDestroy(): void {
    // Envoie la progression finale avant de quitter
    this.sendWatchProgress();
    if (this.progressInterval) { clearInterval(this.progressInterval); }

    this.destroy$.next(); this.destroy$.complete();
    if (this.hls) { this.hls.destroy(); this.hls = null; }
  }

  addToPlaylist(): void {
    this.showPlaylistSelect = true;
    this.playlistService.loadUserPlaylists().subscribe({
      next: () => { if (!this.playlistService.playlists().length) this.showCreatePlaylistPrompt = true; },
      error: (err: any) => console.error(err),
    });
  }

  confirmAdd(): void {
    if (this.selectedPlaylistId && this.course) {
      this.playlistService.addCourseToPlaylist(this.selectedPlaylistId, this.course.id).subscribe({
        next: () => { this.showPlaylistSelect = false; this.selectedPlaylistId = undefined; },
        error: (err: any) => console.error(err),
      });
    }
  }

  cancelAdd(): void { this.showPlaylistSelect = false; this.selectedPlaylistId = undefined; }

  toggleLike(): void {
    if (!this.course || !this.currentUserId) return;
    const orig = this.isLiked, origCount = this.course.like_count || 0;
    this.isLiked = !this.isLiked;
    this.course.like_count = this.isLiked ? origCount + 1 : origCount - 1;
    const obs = this.isLiked ? this.courseService.likeCourse(this.course.id) : this.courseService.unlikeCourse(this.course.id);
    obs.subscribe({
      next: (r: any) => { this.isLiked = r.is_liked; this.course!.like_count = r.like_count; },
      error: () => { this.isLiked = orig; this.course!.like_count = origCount; },
    });
  }

  loadComments(courseId: number): void {
    this.courseService.getComments(courseId).subscribe({
      next: (c: Comment[]) => { this.comments = [...c]; },
      error: (err: any) => console.error(err),
    });
  }

  submitComment(): void {
    if (!this.course || !this.newCommentText.trim()) return;
    const user = this.authService.currentUser!;
    const tmp: Comment = {
      id: Date.now(), text: this.newCommentText.trim(),
      user_id: user.id, user_email: user.email,
      created_at: new Date().toISOString(), user_role: user.role,
    };
    this.comments = [...this.comments, tmp];
    this.newCommentText = '';
    this.courseService.addComment(this.course.id, tmp.text).subscribe({
      next: (s: any) => { this.comments = this.comments.map(c => c.id === tmp.id ? s : c); },
      error: () => { this.comments = this.comments.filter(c => c.id !== tmp.id); },
    });
  }

  deleteComment(commentId: number): void {
    this.courseService.deleteComment(commentId).subscribe({
      next: () => { this.comments = this.comments.filter(c => c.id !== commentId); },
      error: (err: any) => console.error(err),
    });
  }
}
import {
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIf, NgFor, CommonModule } from '@angular/common';
import { PlaylistService } from '../services/playlist.service';
import { CourseService } from '../../course/services/course.service';
import { AuthService } from '../../auth/services/auth.service';
import Hls from 'hls.js';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-playlist-detail',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, CommonModule],
  template: `
    <div class="container page-container">
      <div *ngIf="playlist; else loading">
        <h2 class="dashboard-title">{{ playlist.name }}</h2>
        <p class="detail-text-meta">
          {{ playlist.courses?.length || 0 }} cours dans cette playlist
        </p>

        <div class="grid-container">
          <div
            *ngFor="let entry of playlist.courses || []; trackBy: trackById"
            class="course-card"
            (mouseenter)="onCardHover(entry)"
            (mouseleave)="onCardLeave(entry)"
          >
            <div class="thumbnail-container">
              <img
                [src]="
                  coursesMap[entry.id]?.thumbnail ||
                  'assets/default-thumbnail.jpg'
                "
                alt="Miniature du cours"
                class="thumbnail"
              />
              <div
                class="hover-video"
                [class.visible]="hoveredCourseId === entry.id"
                [routerLink]="['/course', entry.id]"
                [queryParams]="{ playlistId: playlist.id }"
                *ngIf="!isMobile"
              >
                <video
                  #videoPlayer
                  muted
                  playsinline
                  (canplay)="handleVideoCanPlay(entry.id)"
                  [hidden]="!playingVideos[entry.id]"
                >
                  <source
                    [src]="coursesMap[entry.id]?.hls_url"
                    type="application/vnd.apple.mpegurl"
                  />
                </video>
                <div
                  class="loader"
                  *ngIf="
                    hoveredCourseId === entry.id && !playingVideos[entry.id]
                  "
                >
                  Chargement...
                </div>
              </div>
            </div>

            <div class="course-info">
              <h3 class="title">
                {{ coursesMap[entry.id]?.title || 'Chargement...' }}
              </h3>
              <div class="meta">
                <span class="teacher"
                  >Enseignant {{ coursesMap[entry.id]?.teacher_id }}</span
                >
                <span class="views"
                  >{{ coursesMap[entry.id]?.views || 0 }} vues</span
                >
                <span class="likes"
                  >{{ coursesMap[entry.id]?.like_count || 0 }} j'aime</span
                >
              </div>
            </div>
          </div>
        </div>

        <div class="actions">
          <a routerLink="/playlist" class="btn btn-link">Retour aux playlists</a>
        </div>
      </div>

      <ng-template #loading>
        <p *ngIf="playlistService.loading()" class="alert alert-info">
          <span class="spinner"></span> Chargement des détails de la playlist...
        </p>
        <p *ngIf="playlistService.error()" class="alert alert-danger">
          {{ playlistService.error() }}
        </p>
      </ng-template>
    </div>
  `,
  styles: [
    `
      @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

      :host {
  font-family: 'Poppins', sans-serif;
  background-color: #f5f5f5;
  color: #1f2937;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 2rem;
  box-sizing: border-box;
}

.page-container {
  max-width: 900px;
  width: 100%;
  background-color: #ffffff;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
  margin: 0 auto;
}

.dashboard-title {
  color: #1f2937;
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 2.5rem;
  font-weight: 700;
  border-bottom: 3px solid #3b82f6;
  padding-bottom: 1rem;
}

.detail-text-meta {
  font-size: 1.1rem;
  color: #4b5563;
  margin-bottom: 1.5rem;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
}

.course-card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.course-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}

.thumbnail-container {
  position: relative;
  padding-top: 56.25%;
  background: #111827;
}
.thumbnail {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: opacity 0.3s ease;
}

.hover-video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.3s ease;
  z-index: 2;
}
.hover-video.visible {
  opacity: 1;
  visibility: visible;
}

.loader {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #3b82f6;
  font-weight: 600;
  z-index: 3;
}

.course-info {
  padding: 1rem 1.2rem;
}
.title {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}
.meta span {
  font-size: 0.9rem;
  color: #6b7280;
}

.actions .btn-link {
  color: #3b82f6;
  font-weight: 600;
}
.actions .btn-link:hover {
  color: #2563eb;
  background-color: rgba(59, 130, 246, 0.1);
}

.alert-info {
  color: #1e3a8a;
  background-color: rgba(59, 130, 246, 0.1);
  border-color: rgba(59, 130, 246, 0.3);
}
.alert-danger {
  color: #b91c1c;
  background-color: rgba(244, 63, 94, 0.1);
  border-color: rgba(244, 63, 94, 0.3);
}

      .spinner {
        border: 4px solid rgba(56, 102, 65, 0.3);
        border-top: 4px solid #386641;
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

      .icon-warning {
        font-size: 1.4rem;
        font-weight: bold;
      }

      .loading-spinner {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 300px;
        color: rgba(56, 102, 65, 0.8);
        font-size: 1.1rem;
        font-weight: 500;
      }
      .loading-spinner .spinner {
        width: 50px;
        height: 50px;
        border: 5px solid rgba(56, 102, 65, 0.2);
        border-top: 5px solid #386641;
        margin-bottom: 1rem;
      }

      @media (max-width: 768px) {
        .page-container {
          padding: 1.5rem;
          border-radius: 10px;
        }
        .dashboard-title {
          font-size: 1.8rem;
          margin-bottom: 1rem;
          padding-bottom: 1rem;
        }
        .detail-text-meta {
          font-size: 1rem;
          margin-bottom: 1.5rem;
        }
        .grid-container {
          grid-template-columns: 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }
        .course-card {
          border-radius: 8px;
        }
        .course-info {
          padding: 1rem;
        }
        .title {
          font-size: 1.1rem;
          margin-bottom: 0.5rem;
        }
        .meta {
          font-size: 0.9rem;
          gap: 0.6rem;
        }
        .actions {
          margin-top: 1rem;
        }
        .btn-link {
          padding: 0.6rem 1.2rem;
          font-size: 0.95rem;
          border-radius: 6px;
        }
        .alert {
          padding: 1rem;
          margin: 1.5rem auto;
          border-radius: 6px;
          font-size: 0.95rem;
          gap: 0.6rem;
        }
        .alert .spinner {
          width: 20px;
          height: 20px;
          border-width: 3px;
        }
        .alert .icon-warning {
          font-size: 1.2rem;
        }
        .loading-spinner {
          min-height: 250px;
          font-size: 1rem;
        }
        .loading-spinner .spinner {
          width: 40px;
          height: 40px;
          border-width: 4px;
          margin-bottom: 1rem;
        }
      }
    `,
  ],
})
export class PlaylistDetailComponent implements OnInit, OnDestroy {
  public playlist: any;
  public playlistService = inject(PlaylistService);
  private route = inject(ActivatedRoute);
  public courseService = inject(CourseService);
  private authService = inject(AuthService);

  hoveredCourseId: number | null = null;
  hoverTimeout: any;
  isMobile = false;
  coursesMap: { [key: number]: any } = {};

  @ViewChildren('videoPlayer') videoPlayers!: QueryList<
    ElementRef<HTMLVideoElement>
  >;
  playingVideos: { [key: number]: boolean } = {};
  private hlsInstances: { [key: number]: Hls } = {};

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.playlistService.getPlaylistById(id).subscribe({
      next: async (playlist: { courses: any }) => {
        this.playlist = playlist;
        await this.loadAllCourses(playlist.courses || []);
      },
      error: (err: { message: string | null }) => {
        this.playlistService._error.set(err.message);
      },
    });
    this.checkMobile();
  }

  private async loadAllCourses(courseEntries: any[]) {
    const requests = courseEntries.map((entry: any) =>
      this.courseService.getCourse(entry.id)
    );

    forkJoin(requests).subscribe((results: any[]) => {
      results.forEach((course: any, index: string | number) => {
        if (course) {
          this.coursesMap[courseEntries[Number(index)].id] = course;
        }
      });
    });
  }

  trackById(index: number, entry: any) {
    return entry.id;
  }

  onCardHover(course: any) {
    if (this.isMobile || !this.coursesMap[course.id]?.hls_url) return;

    this.hoveredCourseId = course.id;
    this.playingVideos[course.id] = false;
    clearTimeout(this.hoverTimeout);
    this.hoverTimeout = setTimeout(() => this.startHoverVideo(course), 500);
  }

  private startHoverVideo(course: any) {
    const videoRef = this.getVideoElement(course.id);
    const courseData = this.coursesMap[course.id];
    if (!videoRef || !courseData?.hls_url) return;

    const videoEl = videoRef.nativeElement;
    if (this.hlsInstances[course.id]) {
      this.hlsInstances[course.id].destroy();
    }

    if (Hls.isSupported()) {
      const hls = new Hls();
      this.hlsInstances[course.id] = hls;
      hls.loadSource(courseData.hls_url);
      hls.attachMedia(videoEl);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        videoEl.play().catch(() => {});
      });
    } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.src = courseData.hls_url;
      videoEl.play().catch(() => {});
    }
  }

  onCardLeave(course: any) {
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
      (_, index) => this.playlist.courses[index]?.id === courseId
    );
  }

  checkMobile() {
    this.isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );
  }

  canEdit(): boolean {
    return this.authService.hasRole(['teacher', 'admin']);
  }
}
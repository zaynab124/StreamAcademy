import { Component, inject } from '@angular/core';
import { UserService } from '../services/user.service';
import { ActivatedRoute } from '@angular/router';
import { NgFor, NgIf, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [NgFor, NgIf, RouterLink, TitleCasePipe],
  template: `
    <div class="container page-container">

      <div *ngIf="!userService.loading(); else loading">
        <h2 class="dashboard-title">Utilisateur dans la promotion {{ branchId }}</h2>

        <div *ngIf="userService.error()" class="alert alert-danger">
          <span class="icon-warning">!</span>
          {{ userService.error() }}
        </div>

        <div class="table-container" *ngIf="userService.users().length > 0">
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Role</th>
                <th class="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of userService.users()" class="user-row">
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <span class="role-badge role-{{ user.role }}">
                    {{ user.role | titlecase }}
                  </span>
                </td>
                <td class="actions-cell">
                  <a
                    [routerLink]="['/user/management/edit/', user.id]"
                    class="btn btn-link btn-sm"
                    >Vue</a
                  >
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p *ngIf="userService.users().length === 0" class="no-data-message">
          Pas d'utilisateur dans cette promotion
        </p>
      </div>

      <ng-template #loading>
        <p class="alert alert-info">
          <span class="spinner"></span>
          Chargement des utilisateurs de la branche...
        </p>
      </ng-template>

    </div>
  `,
  styles: [
    `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

      :host {
        font-family: 'Inter', sans-serif;
        background-color: #f5f7fa; /* Light cool background */
        color: #333; 
        min-height: 100vh;
        display: flex;
        justify-content: center;
        align-items: flex-start;
        padding: 2rem;
        box-sizing: border-box;
      }

      .page-container {
        max-width: 1200px;
        width: 100%;
        background-color: #ffffff;
        padding: 2.5rem;
        border-radius: 14px;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
      }

      .dashboard-title {
        color: #1f3c88; /* Deep blue */
        margin: 0 0 1.5rem 0;
        font-size: 2.2rem;
        font-weight: 700;
        border-bottom: 2px solid rgba(31, 60, 136, 0.2);
        padding-bottom: 1rem;
      }

      .alert {
        padding: 1.3rem;
        margin: 1.5rem auto;
        border-radius: 10px;
        font-size: 1rem;
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.8rem;
        max-width: 600px;
      }

      .alert-info {
        color: #1f3c88;
        background-color: rgba(31, 60, 136, 0.08);
        border: 1px solid rgba(31, 60, 136, 0.3);
      }

      .alert-danger {
        color: #d32f2f;
        background-color: rgba(211, 47, 47, 0.08);
        border: 1px solid rgba(211, 47, 47, 0.3);
      }

      .spinner {
        border: 3px solid rgba(31, 60, 136, 0.3);
        border-top: 3px solid #1f3c88;
        border-radius: 50%;
        width: 22px;
        height: 22px;
        animation: spin 1s linear infinite;
      }

      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      .icon-warning {
        font-size: 1.3rem;
        font-weight: bold;
      }

      .table-container {
        overflow-x: auto;
        margin-bottom: 1.5rem;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      }

      table {
        width: 100%;
        border-collapse: collapse;
      }

      thead {
        background-color: rgba(31, 60, 136, 0.08);
        color: #1f3c88;
        font-size: 0.95rem;
      }

      th, td {
        padding: 1rem 1.3rem;
        text-align: left;
        border-bottom: 1px solid rgba(31, 60, 136, 0.08);
      }

      th {
        font-weight: 600;
        text-transform: uppercase;
      }

      tbody tr.user-row:nth-child(even) {
        background-color: rgba(31, 60, 136, 0.03);
      }

      tbody tr.user-row:hover {
        background-color: rgba(31, 60, 136, 0.1);
        transition: background-color 0.2s ease-in-out;
      }

      td {
        vertical-align: middle;
        color: #333;
        font-size: 1rem;
      }

      .actions-column {
        width: 100px;
        min-width: 80px;
      }

      .actions-cell {
        display: flex;
        gap: 0.5rem;
        align-items: center;
      }

      .btn {
        padding: 0.6rem 1.2rem;
        border-radius: 6px;
        font-weight: 500;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.3rem;
        transition: 0.2s;
        font-size: 0.95rem;
      }

      .btn-sm {
        padding: 0.35rem 0.7rem;
        font-size: 0.85rem;
        border-radius: 4px;
      }

      .btn-link {
        background-color: #e0e7ff;
        color: #1f3c88;
        border: 1px solid #c7d2fe;
      }

      .btn-link:hover {
        background-color: #1f3c88;
        color: #fff;
        transform: translateY(-1px);
      }

      .role-badge {
        display: inline-block;
        padding: 0.25rem 0.6rem;
        border-radius: 6px;
        font-size: 0.8rem;
        font-weight: 500;
        text-align: center;
      }

      .role-student {
        background-color: rgba(255, 193, 7, 0.2);
        color: #856404;
        border: 1px solid rgba(255, 193, 7, 0.4);
      }

      .role-teacher {
        background-color: rgba(0, 123, 255, 0.2);
        color: #0d6efd;
        border: 1px solid rgba(0, 123, 255, 0.4);
      }

      .role-admin {
        background-color: rgba(220, 53, 69, 0.2);
        color: #d32f2f;
        border: 1px solid rgba(220, 53, 69, 0.4);
      }

      .no-data-message {
        text-align: center;
        font-size: 1rem;
        color: #666;
        padding: 1.8rem;
        background-color: rgba(200, 200, 200, 0.1);
        border: 1px dashed rgba(200, 200, 200, 0.3);
        border-radius: 8px;
        margin-top: 1.5rem;
      }
    `,
  ],
})
export class BranchUsersComponent {
  private route = inject(ActivatedRoute);
  userService = inject(UserService);
  branchId = Number(this.route.snapshot.paramMap.get('id'));

  ngOnInit() {
    this.userService.loadBranchUsers(this.branchId).subscribe();
  }
}
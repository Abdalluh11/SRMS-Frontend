import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScreenDataService, DashboardData } from '@core/mock-pages/screen-data.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly dataService = inject(ScreenDataService);
  readonly dashboard = signal<DashboardData | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly today = new Date();

  get currentDashboard(): DashboardData {
    return this.dashboard()!;
  }

  constructor() {
    this.dataService.getDashboard().subscribe({
      next: data => this.dashboard.set(data),
      error: () => {
        this.errorMessage.set('تعذّر تحميل لوحة المعلومات من ملف JSON.');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }

  formatDate(value: string): string {
    return new Intl.DateTimeFormat('ar', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  }

  formatAmount(value: number): string {
    return new Intl.NumberFormat('ar', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(value);
  }

  statusClass(status: string): string {
    if (status.includes('تحضير')) return 'status-progress';
    if (status === 'جاهز') return 'status-ready';
    if (status === 'مكتمل') return 'status-done';
    return '';
  }
}

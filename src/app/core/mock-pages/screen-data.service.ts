import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export type ScreenKey = 'products' | 'inventory' | 'orders' | 'kitchen' | 'kitchen-departments';
export type ScreenDataSource = 'json' | 'api';

export interface ScreenColumn {
  field: string;
  label: string;
}

export interface ScreenPageData {
  dataSource?: ScreenDataSource;
  title: string;
  description: string;
  entity: string;
  columns: ScreenColumn[];
  rows: Record<string, unknown>[];
}

interface ApiScreenConfig {
  endpoint: string;
  metadata: Omit<ScreenPageData, 'dataSource' | 'rows'>;
}

// أضف الشاشة هنا عند نقلها من JSON إلى API. الصفحات غير المدرجة تبقى على ملفات JSON.
const API_SCREENS: Partial<Record<ScreenKey, ApiScreenConfig>> = {
  inventory: {
    endpoint: '/Inventory',
    metadata: {
      title: 'المخزون',
      description: 'عرض المخازن المسجلة في النظام.',
      entity: 'Inventory',
      columns: [
        { field: 'id', label: 'رقم المخزن' },
        { field: 'name', label: 'اسم المخزن' },
        { field: 'location', label: 'الموقع' },
        { field: 'type', label: 'النوع' },
        { field: 'accountId', label: 'رقم الحساب' },
      ],
    },
  },
};

export interface DashboardData {
  title: string;
  description: string;
  metrics: { label: string; value: number; icon: string; tone: string }[];
  recentOrders: {
    id: number;
    orderDate: string;
    orderType: string;
    netAmount: number;
    status: string;
  }[];
}

@Injectable({ providedIn: 'root' })
export class ScreenDataService {
  private readonly apiHttp = inject(HttpClient);
  // قراءة ملفات الأصول مباشرة من تطبيق Angular دون تمريرها على interceptor عنوان الـAPI.
  private readonly assetsHttp = new HttpClient(inject(HttpBackend));

  getDashboard(): Observable<DashboardData> {
    return this.assetsHttp.get<DashboardData>('/assets/jsons/dashboard.json');
  }

  getPage(key: ScreenKey): Observable<ScreenPageData> {
    const apiScreen = API_SCREENS[key];
    if (apiScreen) {
      return this.apiHttp.get<unknown>(apiScreen.endpoint).pipe(
        map((response) => ({
          ...apiScreen.metadata,
          dataSource: 'api' as const,
          rows: this.extractRows(response),
        }))
      );
    }

    return this.assetsHttp
      .get<ScreenPageData>(`/assets/jsons/${key}.json`)
      .pipe(map((definition) => ({ ...definition, dataSource: 'json' as const })));
  }

  private extractRows(response: unknown): Record<string, unknown>[] {
    if (Array.isArray(response)) return response as Record<string, unknown>[];

    if (response && typeof response === 'object') {
      const value = response as { data?: unknown; items?: unknown; Data?: unknown; Items?: unknown };
      if (Array.isArray(value.data)) return value.data as Record<string, unknown>[];
      if (Array.isArray(value.Data)) return value.Data as Record<string, unknown>[];
      if (Array.isArray(value.items)) return value.items as Record<string, unknown>[];
      if (Array.isArray(value.Items)) return value.Items as Record<string, unknown>[];

      const nestedValue = value.data ?? value.Data;
      if (nestedValue && typeof nestedValue === 'object') {
        const nested = nestedValue as { data?: unknown; items?: unknown; Data?: unknown; Items?: unknown };
        if (Array.isArray(nested.data)) return nested.data as Record<string, unknown>[];
        if (Array.isArray(nested.Data)) return nested.Data as Record<string, unknown>[];
        if (Array.isArray(nested.items)) return nested.items as Record<string, unknown>[];
        if (Array.isArray(nested.Items)) return nested.Items as Record<string, unknown>[];
      }
    }

    return [];
  }
}

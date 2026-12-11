import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';

export type ScreenKey = 'products' | 'inventory' | 'orders' | 'kitchen' | 'kitchen-departments';
export type ScreenDataMode = 'json' | 'api';
export type ScreenDataSource = 'json' | 'api';

/**
 * مصدر بيانات الشاشات الجديدة فقط.
 * عند جاهزية الـAPI غيّر القيمة إلى 'api' وأضف المسارات في API_ENDPOINTS أدناه.
 * الشاشات المرتبطة حاليًا بالـAPI لا تمر عبر هذه الخدمة ولا تتأثر بهذا الخيار.
 */
export const SCREEN_DATA_MODE: ScreenDataMode = 'json';

const API_ENDPOINTS: Partial<Record<ScreenKey, string>> = {
  // هذا المسار موجود في الـAPI؛ بقية المسارات تُضاف هنا عندما تصبح جاهزة.
  products: '/Products/pagination?PageNumber=1&PageSize=100',
};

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
    const fileRequest = this.assetsHttp.get<ScreenPageData>(`/assets/jsons/${key}.json`);

    if (SCREEN_DATA_MODE === 'json' || !API_ENDPOINTS[key]) {
      return fileRequest.pipe(map((definition) => ({ ...definition, dataSource: 'json' as const })));
    }

    return forkJoin({ definition: fileRequest, response: this.apiHttp.get<unknown>(API_ENDPOINTS[key]!) }).pipe(
      map(({ definition, response }) => ({
        ...definition,
        dataSource: 'api' as const,
        rows: this.extractRows(response),
      }))
    );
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

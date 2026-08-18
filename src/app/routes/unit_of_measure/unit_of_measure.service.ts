export interface UnitElement {
  id?: number;
  name: string;
  symbol: string;
  weight?: number;
}

export interface UnitMeasureDto {
  id: number;
  nameAr: string;
  nameEn: string;
  symbol: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  meta: any;
  messages: string[];
  succeeded: boolean;
}

// import { ChangeDetectorRef, inject, Injectable } from '@angular/core';
// import { HttpClient, HttpParams } from '@angular/common/http';
// import { BehaviorSubject, Observable, of, tap } from 'rxjs';

// @Injectable({
//   providedIn: 'root',
// })
// export class UnitOfMeasureDataService {
//   private _units$ = new BehaviorSubject<UnitElement[]>([]);
//   private _totalCount$ = new BehaviorSubject<number>(0);
//   public loadedCount = 0;

//   units$: Observable<UnitElement[]> = this._units$.asObservable();
//   totalCount$: Observable<number> = this._totalCount$.asObservable();

//   constructor(private http: HttpClient) {
//     this.loadPage(1, 5).subscribe();

//     this._units$.subscribe(res => console.log(res));
//     this._totalCount$.subscribe(res => console.log(res));
//   }

//   public loadPage(pageNumber: number, pageSize: number): Observable<any> {
//     const loadedCount = this._units$.value.length;
//     const requiredCount = pageNumber * pageSize;

//     if (loadedCount >= requiredCount) {
//       return of(null);
//     }

//     const params = new HttpParams().set('PageNumber', pageNumber).set('PageSize', pageSize);

//     return this.http
//       .get<PaginatedResponse<UnitElement>>('/UnitMeasure/pagination', { params })
//       .pipe(
//         tap(response => {
//           const current = this._units$.getValue();
//           const newItems = response.data.slice(
//             Math.max(0, current.length - (pageNumber - 1) * pageSize)
//           );

//           this._units$.next([...current, ...newItems]);
//           this.loadedCount += newItems.length;

//           this._totalCount$.next(response.totalCount);
//         })
//       );
//   }

//   reset(): void {
//     this._units$.next([]);
//   }

//   delete(id: number) {
//     return this.http.delete(`/UnitOfMeasure/${id}`);
//   }

//   add(dto: { name: string; symbol: string }) {
//     return this.http.post<any>('/UnitMeasure/Create', dto).pipe(
//       tap(res => {
//         const currentUnits = this._units$.getValue();
//         this._units$.next([...currentUnits, res.data]);

//         const currentCounts = this._totalCount$.getValue();

//         this._totalCount$.next(currentCounts + 1);
//       })
//     );
//   }

//   // loadNextPage(): void {
//   //   this.loadPage(this._currentPage + 1, this._pageSize).subscribe();
//   // }
// }

export interface DialogData {
  IsEditMode: boolean;
  unit: UnitElement;
}
import { Injectable, Signal, signal, WritableSignal, ɵunwrapWritableSignal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UnitOfMeasureDataService {
  // Signals
  readonly units = signal<UnitElement[]>([]);
  readonly totalCount = signal<number>(0);

  loadedCount = 0;
  public editUnit: WritableSignal<UnitElement> = signal({
    id: 0,
    name: '',
    symbol: '',
  });

  isEditMode: WritableSignal<boolean> = signal(false);

  setEditUnit(unit: UnitElement) {
    this.editUnit.set(unit);
  }

  setEditMode(mode: boolean) {
    this.isEditMode.set(mode);
  }
  constructor(private http: HttpClient) {
    this.loadPage(1, 5).subscribe();

    // إذا أردت مراقبة التغييرات استخدم effect بدلاً من subscribe
    // effect(() => {
    //   console.log(this.units());
    //   console.log(this.totalCount());
    // });
  }

  loadPage(pageNumber: number, pageSize: number): Observable<any> {
    const loadedCount = this.units().length;
    const requiredCount = pageNumber * pageSize;

    if (loadedCount >= requiredCount) {
      return of(null);
    }

    const params = new HttpParams().set('PageNumber', pageNumber).set('PageSize', pageSize);

    return this.http
      .get<PaginatedResponse<UnitElement>>('/UnitMeasure/pagination', { params })
      .pipe(
        tap(response => {
          const current = this.units();

          const newItems = response.data.slice(
            Math.max(0, current.length - (pageNumber - 1) * pageSize)
          );

          this.units.set([...current, ...newItems]);
          this.loadedCount += newItems.length;

          this.totalCount.set(response.totalCount);
        })
      );
  }

  reset(): void {
    this.units.set([]);
    this.totalCount.set(0);
    this.loadedCount = 0;
  }

  delete(id: number) {
    return this.http.delete(`/UnitOfMeasure/${id}`);
  }

  add(dto: { name: string; symbol: string }) {
    return this.http.post<any>('/UnitMeasure/Create', dto).pipe(
      tap(res => {
        this.units.update(units => [...units, res.data]);
        this.totalCount.update(count => count + 1);
      })
    );
  }
}

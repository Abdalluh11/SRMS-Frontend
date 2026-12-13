import { Injectable, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class BranchContextService {
  private readonly route = inject(ActivatedRoute);
  readonly branchId = signal<number | null>(null);

  constructor() {
    this.route.queryParamMap
      .pipe(map(params => this.parseBranchId(params.get('branchId'))))
      .subscribe(branchId => this.branchId.set(branchId));
  }

  private parseBranchId(value: string | null): number | null {
    if (!value || !/^\d+$/.test(value)) return null;
    const branchId = Number(value);
    return Number.isSafeInteger(branchId) && branchId > 0 ? branchId : null;
  }
}

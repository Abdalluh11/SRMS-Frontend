import { ApiResponse } from 'app/routes/models/models';
import { Observable } from 'rxjs';

export abstract class CrudService<T> {
  abstract getAll(): Observable<ApiResponse<T>>;

  abstract create(): Observable<any>;

  abstract update(): Observable<any>;

  abstract delete(): Observable<any>;
}

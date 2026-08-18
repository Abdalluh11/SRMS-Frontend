import { CrudService } from '../services/crud.service';
import { CrudColumn } from './crud-column';
import { CrudField } from './crud-field';

export interface CrudPageConfig<T> {
  title: string;

  icon: string;

  entityName: string;

  api: CrudService<T>;

  columns: CrudColumn<T>[];

  fields: CrudField<T>[];
}

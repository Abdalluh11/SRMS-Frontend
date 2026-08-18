export interface CrudColumn<T> {
  key: keyof T;

  title: string;

  sortable?: boolean;

  width?: string;

  align?: 'left' | 'center' | 'right';
}

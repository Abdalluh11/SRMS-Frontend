export interface CrudColumn<T> {
  key: keyof T;
  title: string;
  width?: string;
  class?: string;
}

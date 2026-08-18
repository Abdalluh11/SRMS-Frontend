export interface ApiResponse<T> {
  statusCode: number;
  succeeded: boolean;
  message: string;
  data: T;
}

export interface Role {
  id: number;
  name: string;
}

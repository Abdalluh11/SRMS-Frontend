import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Alert } from 'app/routes/models/models';

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  // private apiUrl = 'http://localhost:3000/api';  // Replace with your backend URL

  constructor(private http: HttpClient) {}

  getAlerts(): Observable<Alert[]> {
    return this.http.get<Alert[]>(`/alerts`);
  }

  markAlertAsRead(alertId: number): Observable<any> {
    return this.http.put(`/alerts/${alertId}`, { status: 'read' });
  }
}

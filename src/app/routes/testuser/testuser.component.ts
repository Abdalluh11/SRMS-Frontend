import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'test-users',
  standalone: true,
   imports: [CommonModule],
  templateUrl: './testuser.component.html'
})
export class TestUsersComponent implements OnInit {

  users: string[] = [];

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.http.get<string[]>('api/Test')
      .subscribe({
        next: (response) => {
          this.users = response;
        },
        error: (error) => {
          console.error(error);
        }
      });
  }
}

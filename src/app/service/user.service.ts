import { Injectable } from '@angular/core';
import { map, Observable, of } from 'rxjs';
import { User } from '@core';
// import { User } from 'app/routes/models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private localUsers: User[] = [];

  getUsersLocal(): Observable<User[]> {
    return of(this.localUsers);
  }

  addUserLocal(user: User): Observable<User> {
    user.id = this.localUsers.length + 1;
    this.localUsers.push(user);
    return of(user);
  }

  updateUserLocal(user: User): Observable<User> {
    const index = this.localUsers.findIndex(u => u.id === user.id);
    if (index !== -1) this.localUsers[index] = user;
    return of(user);
  }

  deleteUserLocal(id: number): Observable<void> {
    this.localUsers = this.localUsers.filter(u => u.id !== id);
    return of();
  }
}





// import { Role } from 'app/routes/models/user.model';

// import { HttpClient, HttpHeaders } from '@angular/common/http';

// import { UserDTOs , UserResponse } from 'app/routes/models/user.model';

// @Injectable({
//   providedIn: 'root'
// })
// export class UserServices {

//   constructor(private http: HttpClient) {}


//   addUser(user: UserDTOs): Observable<UserResponse> {
//     const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
//     return this.http.post<UserResponse>("/User/Create", user, { headers });
//   }

//   getRoles(): Observable<Role[]> {
//     return this.http.get<{ data: Role[] }>("/Roles/Role-List").pipe(
//       map(response => response.data)
//     );
//   }
// }

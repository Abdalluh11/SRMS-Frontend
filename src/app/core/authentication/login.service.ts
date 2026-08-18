// import { HttpClient } from '@angular/common/http';
// import { Injectable, inject } from '@angular/core';
// import { map, Observable, tap } from 'rxjs';

// import { Menu } from '@core';
// import { Token, User } from './interface';



// export interface PaginatedResponse<T> {
//   data: T[];
//   currentPage: number;
//   totalPages: number;
//   totalCount: number;
//   pageSize: number;
//   hasPreviousPage: boolean;
//   hasNextPage: boolean;
//   meta: any;
//   messages: string[];
//   succeeded: boolean;
// }


// @Injectable({
//   providedIn: 'root',
// })
// export class LoginService {
//   protected readonly http = inject(HttpClient);

//   login(username: string, password: string) {
//     console.log(username);
//     return this.http.post<any>('/auth/login', { username, password});

//   }

//   refresh(params: Record<string, any>) {
//     console.log(params)
//     return this.http.post<Token>('/auth/refresh', params);
//   }

//   logout() {
//     return this.http.post<any>('/auth/logout', {});
//     // console.log("log out");
//   }

//   // me() {
//   //   return this.http.get<any>('/me').pipe(user=>
//   //     {
//   //       console.log(user);
//   //       return user;
//   // });
//   // }

//   me(): Observable<User> { return this.http.get<User>('http://localhost:5172/me'); }

//   menu() {
//     return this.http.get<{menu:Menu[]}>('/me/menu').pipe(map(res =>{
//     var menu : Menu[] = res.menu;
//     console.log(menu);
//      return res;
//     } ));
//   }
// }
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { Menu } from '@core';
import { ApiResponse, Token, User } from './interface';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  protected readonly http = inject(HttpClient);

  // login(username: string, password: string) {
  //   return this.http.post<any>('/auth/login', { username, password}).pipe(res =>{
  //    console.log(res);
  //    return res;
  //   } );
  // }

   login(username: string, password: string): Observable<ApiResponse<Token[]>> {
    return this.http.post<ApiResponse<Token[]>>(
      '/auth/login',
      { username, password}
    ).pipe(res => {
      console.log(res);
      return res;
    });
  }

  refresh(params: Record<string, any>) {
    return this.http.post<Token>('/auth/refresh', params);
  }

  logout() {
    return this.http.post<any>('/auth/logout', {});
  }

  me() {
    return this.http.get<User>('/me');
  }

  menu() {
    return this.http.get<{ menu: Menu[] }>('/me/menu').pipe(map(res => res.menu));
  }
}

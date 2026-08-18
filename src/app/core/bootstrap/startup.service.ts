// import { Injectable, inject } from '@angular/core';
// import { AuthService, User } from '@core/authentication';
// import { NgxPermissionsService, NgxRolesService } from 'ngx-permissions';
// import { switchMap, tap } from 'rxjs';
// import { Menu, MenuService } from './menu.service';

// @Injectable({
//   providedIn: 'root',
// })

// export class StartupService {
//   private readonly authService = inject(AuthService);
//   private readonly menuService = inject(MenuService);
//   private readonly permissonsService = inject(NgxPermissionsService);
//   private readonly rolesService = inject(NgxRolesService);


//   load() {
//     return new Promise<void>((resolve, reject) => {
//       this.authService
//         .change()
//         .pipe(
//           tap(user =>{
//             console.log();
//             this.setPermissions(user);
//           }),
//           switchMap(() => this.authService.menu()),
//           tap((res: any) => this.setMenu(res?.menu ?? res))
//         )
//         .subscribe({
//           next: () => resolve(),
//           error: () => resolve(),
//         });
//     });
//   }

//   private setMenu(menu: Menu[]) {
//     console.log(menu);
//     this.menuService.addNamespace(menu, 'menu');
//     this.menuService.set(menu);
//   }

//   private setPermissions(user: User) {
//     const permissions = ['canAdd', 'canDelete', 'canEdit', 'canRead'];
//     this.permissonsService.loadPermissions(user.permissions!);
//     // this.rolesService.flushRoles();
//     // this.rolesService.addRoles({ ADMIN: permissions });

//   }

// //   private setPermissions(user: User | null) {

// //   if (!user) {
// //     this.permissonsService.flushPermissions();
// //     return;
// //   }

// //   console.log(user.permissions);

// //   this.permissonsService.loadPermissions(user.permissions ?? []);
// // }
// }

// // import { Injectable, inject } from '@angular/core';
// // import { AuthService, User } from '@core/authentication';
// // import { NgxPermissionsService, NgxRolesService } from 'ngx-permissions';
// // import { filter, switchMap, tap } from 'rxjs';
// // import { Menu, MenuService } from './menu.service';

// // @Injectable({
// //   providedIn: 'root',
// // })
// // export class StartupService {

// //   private readonly authService = inject(AuthService);
// //   private readonly menuService = inject(MenuService);
// //   private readonly permissonsService = inject(NgxPermissionsService);
// //   private readonly rolesService = inject(NgxRolesService);

// //   load() {

// //     return new Promise<void>((resolve) => {

// //       this.authService
// //         .change()
// //         .pipe(

// //           filter(user => !!user),

// //           tap(user => this.setPermissions(user)),

// //           switchMap(() => this.authService.menu()),

// //           tap((res: any) => this.setMenu(res?.menu ?? res))
// //         )
// //         .subscribe({
// //           next: () => resolve(),
// //           error: (err) => {

// //             console.error(err);

// //             resolve();
// //           },
// //         });
// //     });
// //   }

// //   private setMenu(menu: Menu[]) {

// //     console.log(menu);

// //     // this.menuService.clear();

// //     this.menuService.addNamespace(menu, 'menu');

// //     this.menuService.set(menu);
// //   }

// //   private setPermissions(user: User | null) {

// //     if (!user) {

// //       this.permissonsService.flushPermissions();

// //       return;
// //     }

// //     console.log(user.permissions);

// //     this.permissonsService.loadPermissions(user.permissions ?? []);
// //   }
// // }
import { Injectable, OnInit, inject } from '@angular/core';
import { AuthService, User } from '@core/authentication';
import { NgxPermissionsService, NgxRolesService } from 'ngx-permissions';
import { switchMap, tap } from 'rxjs';
import { Menu, MenuService } from './menu.service';

@Injectable({
  providedIn: 'root',
})
export class StartupService {
  private readonly authService = inject(AuthService);
  private readonly menuService = inject(MenuService);
  private readonly permissonsService = inject(NgxPermissionsService);
  private readonly rolesService = inject(NgxRolesService);
  permissions = this.authService.user;
  /**
   * Load the application only after get the menu or other essential informations
   * such as permissions and roles.
   */

  load() {
    return new Promise<void>((resolve, reject) => {
      this.authService
        .change()
        .pipe(
          tap(user => this.setPermissions(user)),
          switchMap(() => this.authService.menu()),
          tap(menu => this.setMenu(menu))
        )
        .subscribe({
          next: () => resolve(),
          error: () => resolve(),
        });
    });
  }

  private setMenu(menu: Menu[]) {
    this.menuService.addNamespace(menu, 'menu');
    this.menuService.set(menu);
  }

  // private setPermissions() {
  //   // In a real app, you should get permissions and roles from the user information.
  //   const permissions = ['canAdd', 'canDelete', 'canEdit', 'canRead'];

  //   // const permissions = this.user.permissions;
  //   this.permissonsService.loadPermissions(permissions);
  //   this.rolesService.flushRoles();
  //   this.rolesService.addRoles({ ADMIN: permissions });

  //   // Tips: Alternatively you can add permissions with role at the same time.
  //   // this.rolesService.addRolesWithPermissions({ ADMIN: permissions });
  // }

  private setPermissions(user: User) {
  console.log('setPermissions',user);
  if (!user) {

    this.permissonsService.flushPermissions();
    return;
  }
  // this.permissonsService.flushPermissions();
  const permissions = user.permissions ?? [];

  console.log('this is Permission', permissions);
  this.permissonsService.loadPermissions(permissions);
  // this.permissonsService.loadPermissions(permissions);

}
}

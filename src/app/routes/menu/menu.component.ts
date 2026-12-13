// import { Component, inject, OnInit } from '@angular/core';
// import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
// import { MatButtonToggleModule } from '@angular/material/button-toggle';
// import { KitchenDepartment, ProductMenu, ProductMenuOrder, ProductSize } from '../models/models';
// import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
// import { CommonModule } from '@angular/common';
// import { MenuItemService } from 'app/service/menu-item.service';
// import { BehaviorSubject, Observable } from 'rxjs';
// import { Product } from '../models/models';
// import { MatSidenavContainer, MatSidenavContent, MatSidenav } from '@angular/material/sidenav';
// import { MatButtonModule } from '@angular/material/button';
// import { MatSelectModule } from '@angular/material/select';
// import { MatFormFieldModule } from '@angular/material/form-field';
// import { MatSidenavModule } from '@angular/material/sidenav';
// import { MatCardHeader } from '@angular/material/card';
// import { MatCardModule } from '@angular/material/card';
// import { MatRadioButton } from '@angular/material/radio';
// import { ProductService } from 'app/service/product.service';
// import { ProductMenuService } from 'app/service/product.menu.service';
// import { InvoiceComponent } from '../invoice/invoice.component';
// // import { ControlPanelMenuComponent } from "app/components/control-panelmenu/controlpanelmenu.component";
// import { TokenService } from '@core';

// export interface productDetails {
//   product: Product | undefined;
//   productSize: ProductSize | undefined;
// }
// @Component({
//   selector: 'menu',
//   templateUrl: './menu.component.html',
//   styleUrl: './menu.component.scss',
//   standalone: true,
//   imports: [
//     MatButtonToggleModule,
//     FormsModule,
//     ReactiveFormsModule,
//     MatFormFieldModule,
//     MatSelectModule,
//     MatButtonModule,
//     CommonModule,
//     MatSidenavModule,
//     MatCardModule,
//     InvoiceComponent,
//   ],
// })
// export class MenuComponent implements OnInit {
//   private readonly menuItemService = inject(MenuItemService);
//   private readonly productMenuService = inject(ProductMenuService);
//   private readonly tokenService = inject(TokenService);
//   KitchenDepartment$ = this.menuItemService.kitchenDepartment$;
//   productDepartment$ = this.menuItemService.productDepartment$;
//   productSize$ = this.menuItemService.productSize$;
//   productMenuOrder$ = this.productMenuService.productMenuOrder$;
//   // product details
//   token: any;
//   // seleted
//   selectedDepartmentId: number | undefined;
//   selectedProduct: Product | undefined;
//   selectedSize: ProductSize | undefined;
//   countSelected: number = 0;

//   loading = false;

//   errorMessage = '';

//   constructor(private modalService: NgbModal) {
//     this.loadDepartments();
//   }

//   ngOnInit(): void {
//     //  this.onDepartmentChange();
//   }

//   onDepartmentChange(departmentId: number) {
//     this.menuItemService.getProductsByDepartment(departmentId).subscribe();
//   }

//   changeRadioButton(product: Product, productSize: ProductSize) {
//     const currentCart = this.productMenuService.getCart();

//     const existingItem = currentCart.find(
//       item => item.productId === product.id && item.productSizeId === productSize.id
//     );
//     if (existingItem) {
//       this.countSelected = existingItem.quantity;
//     } else {
//       this.countSelected = 0;
//     }
//   }

//   selectProductChange(product: Product) {
//     this.selectedSize = undefined;
//     this.countSelected = 0;
//     this.selectedProduct = product;
//     this.menuItemService.getProductSizes(product.id).subscribe();
//   }

//   loadDepartments() {
//     this.loading = true;
//     this.errorMessage = '';

//     this.menuItemService.getDepartments().subscribe();
//     this.menuItemService.getProductsByDepartment(1031).subscribe();
//   }

//   getMyToken() {
//     this.token = this.tokenService.token;
//   }

//   incrementQuantity(product: Product, productSize: ProductSize): void {
//     this.countSelected++;
//     this.productMenuService.addToCart(product, productSize, 1);
//   }

//   decrementQuantity(product: Product, productSize: ProductSize): void {
//     if (this.countSelected > 0) {
//       this.countSelected--;
//       this.productMenuService.decrementQuantity(product, productSize);
//     }
//   }

//   onSelectChange() {
//     console.log('القيمة المختارة:', this.selectedSize);
//   }

//   onInputChange(event: any) {
//     if (this.countSelected < 0 || this.countSelected == undefined) {
//       this.countSelected = 0;
//     }
//   }

//   loadDepartmentData(id: number): void {}
// }

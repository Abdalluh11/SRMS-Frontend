import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ProductMenuOrder } from '../models/models';
import { ProductMenuService } from 'app/service/product.menu.service';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-invoice',
  standalone: true,
  imports: [CommonModule] ,
  templateUrl: './invoice.component.html',
  styleUrl: './invoice.component.scss'

})
export class InvoiceComponent implements OnInit, OnDestroy {
  cartItems: ProductMenuOrder[] = [];
  isVisible: boolean = false;

  private subscription!: Subscription;

  constructor(
    private productMenuService: ProductMenuService
  ) {}

  ngOnInit(): void {
    this.subscription = this.productMenuService.productMenuOrder$.subscribe(
      (items: ProductMenuOrder[]) => {
        this.cartItems = items;
        this.isVisible = items.length > 0;
      }
    );
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }


  get totalQuantity(): number {
    return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  get totalPrice(): number {
    return this.cartItems.reduce((sum, item) => {
      const price = item.productSize?.basePrice || 0;
      return sum + (item.quantity * price);
    }, 0);
  }
}

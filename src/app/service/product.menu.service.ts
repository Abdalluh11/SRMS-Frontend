
  import { inject, Injectable } from '@angular/core';
  import { HttpClient, HttpHeaders } from '@angular/common/http';
  import { BehaviorSubject, Observable, tap } from 'rxjs';
  import { HeldInvoice, Invoice, Product, ProductMenuOrder, ProductSize } from 'app/routes/models/models';



  @Injectable({
    providedIn: 'root'
  })

  export class ProductMenuService {
   private http: HttpClient = inject(HttpClient);


  private _productMenuOrders$ = new BehaviorSubject<ProductMenuOrder[]>([]);
   productMenuOrder$: Observable<ProductMenuOrder[]> = this._productMenuOrders$.asObservable();


  private _subTotal$ = new BehaviorSubject<number>(0);
  subTotal$ = this._subTotal$.asObservable();


    private _heldInvoice$ = new BehaviorSubject<HeldInvoice[]>([]);
   heldInvoice$: Observable<HeldInvoice[]> = this._heldInvoice$.asObservable();

    getCart(): ProductMenuOrder[] {
      return this._productMenuOrders$.getValue();
    }

    addToCart(product: Product, productSize: ProductSize, quantity: number = 1): void {
      const currentCart = this.getCart();

      const existingItem = currentCart.find(
        item => item.productId === product.id && item.productSizeId === productSize.id
      );

      if (existingItem) {

        existingItem.quantity += quantity;
      } else {

        const newItem: ProductMenuOrder = {
          productId: product.id,
          productSizeId: productSize.id,
          quantity: quantity,
          product: product,
          productSize: productSize
        };
        currentCart.push(newItem);
      }

      this._productMenuOrders$.next([...currentCart]);
      this.calculateTotalPrice();
    }


    getSubTotal(): number{
      return this._subTotal$.getValue();
    }
    getAllHeldInvoice():HeldInvoice[]{
      return this._heldInvoice$.getValue();
    }

    HoldInvoice(heldInvoice: HeldInvoice){
      const currentValue = this._heldInvoice$.getValue();
      this._heldInvoice$.next([...currentValue, heldInvoice]);
    }


   removeFromHeld(id: number): void {
    var filterheld = this._heldInvoice$.getValue().filter(h => h.id !== id);

    this._heldInvoice$.next(filterheld);
  }



 setCart(items: ProductMenuOrder[]): void {
  this._productMenuOrders$.next(items);
}

    incrementQuantity(product: Product, productSize: ProductSize): void {
      this.addToCart(product, productSize, 1);
    }


    decrementQuantity(product: Product, productSize: ProductSize): void {
      const currentCart = this.getCart();
      const existingItem = currentCart.find(
        item => item.productId === product.id && item.productSizeId === productSize.id
      );
      if (existingItem) {
        existingItem.quantity--;

        if (existingItem.quantity <= 0) {
          const index = currentCart.findIndex(
            item => item.productId === product.id && item.productSizeId === productSize.id
          );
          if (index > -1) {
            currentCart.splice(index, 1);
          }
        }
        this._productMenuOrders$.next([...currentCart]);
      }
    }


    removeFromCart(productId: number, productSizeId: number): void {
      const currentCart = this.getCart();

      const updatedCart = currentCart.filter(
        item => !(item.productId === productId && item.productSizeId === productSizeId)
      );

      this._productMenuOrders$.next(updatedCart);
    }


    getTotal(): number {
      const cart = this.getCart();
      return cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
    }


    calculateTotalPrice(){
      const cart = this.getCart();

      const totals = cart.reduce((sum, item) => {

        const itemPrice = item.productSize?.basePrice || 0;
        return sum + (item.quantity * itemPrice);
      }, 0);

      this._subTotal$.next(totals);
    }

    clearCart(): void {
      this._productMenuOrders$.next([]);
    }




  public submitInvoice(tableNumber: number, discount: number, netAmount: number, id: number): Observable<any> {



const invoiceDDD = {
  items: this._productMenuOrders$.value.map((item: any) => ({
    productId: item.productId,
    productSizeId: item.productSizeId,
    quantity: item.quantity,
    product: item.product ? {
      id: item.product.id,
      name: item.product.name,
      description: item.product.description,
      imageUrl: item.product.imageUrl || '',
      kitchenDepartmentId: item.product.kitchenDepartmentId
    } : null,
    productSize: item.productSize ? {
      id: item.productSize.id,
      description: item.productSize.description,
      quantityInUnit: item.productSize.quantityInUnit,
      basePrice: item.productSize.basePrice
    } : null
  })),
  status: "Pending",
  paymentMethod: 'cash',
  total: this._subTotal$.value,
  discountAmount: discount || 0,
  netAmount: netAmount,
  type: 'local',
  timestamp: new Date().toISOString(),
  tableNumber: tableNumber || 0
};

console.log('البيانات المرسالة:', JSON.stringify(invoiceDDD, null, 2));


return this.http.post("/api/Orders", invoiceDDD);



  }


  }

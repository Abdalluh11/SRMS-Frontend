import { CommonModule } from "@angular/common";
import { Component, computed, Input, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { InvoiceItem, Product } from "app/routes/models/models";
import { RestaurantService } from "app/service/restaurantservice";

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex h-full gap-4">
      <!-- Left: Products / Pending -->
      <div class="flex-1 flex flex-col gap-4">
        <div class="flex items-center gap-2 bg-white p-3 rounded-2xl shadow-sm">
          <input type="text" [(ngModel)]="searchQuery" placeholder="Search products..." class="flex-1 outline-none text-sm px-2" />
          <div class="flex gap-1">
            <button (click)="currentMode = 'catalog'" [class.bg-slate-800]="currentMode === 'catalog'" [class.text-white]="currentMode === 'catalog'" class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all border border-slate-100">CATALOG</button>
            <button (click)="currentMode = 'suspended'" [class.bg-slate-800]="currentMode === 'suspended'" [class.text-white]="currentMode === 'suspended'" class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all border border-slate-100">
              PENDING ({{suspendedInvoices().length}})
            </button>
          </div>
        </div>

        <!-- Catalog View -->
        <div *ngIf="currentMode === 'catalog'" class="flex-1 flex flex-col gap-4 overflow-hidden">
          <div class="flex gap-2 overflow-x-auto py-1 custom-scrollbar no-scrollbar">
            <button *ngFor="let cat of categories"
                    (click)="selectedCategory = cat"
                    [class.bg-emerald-500]="selectedCategory === cat"
                    [class.text-white]="selectedCategory === cat"
                    class="px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-50 whitespace-nowrap shadow-sm">
              {{cat}}
            </button>
          </div>
          <div class="pos-grid overflow-y-auto custom-scrollbar flex-1 pb-4">
            <div *ngFor="let product of filteredProducts()"
                 (click)="addToCart(product)"
                 class="bg-white p-3 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer border border-transparent hover:border-emerald-500 group relative">
              <img [src]="product.image" class="w-full h-24 object-cover rounded-xl mb-3" />
              <h3 class="font-semibold text-xs text-slate-800 truncate">{{product.name}}</h3>
              <p class="text-emerald-600 font-bold text-sm">{{product.price | currency}}</p>
            </div>
          </div>
        </div>

        <!-- Suspended Invoices View -->
        <div *ngIf="currentMode === 'suspended'" class="flex-1 overflow-y-auto custom-scrollbar">
          <div *ngIf="suspendedInvoices().length === 0" class="h-full flex flex-col items-center justify-center text-slate-400">
            <p class="text-sm">No suspended invoices</p>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div *ngFor="let inv of suspendedInvoices()" class="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
               <div class="flex justify-between items-start mb-2">
                 <span class="text-xs font-bold text-slate-800">#{{inv.id}}</span>
                 <span class="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-bold">{{inv.timestamp | date:'shortTime'}}</span>
               </div>
               <p class="text-xs text-slate-500 mb-3">{{inv.items.length}} items • {{inv.total | currency}}</p>
               <button (click)="resumeInvoice(inv.id)" class="w-full py-2 bg-slate-800 text-white text-[10px] font-bold rounded-lg uppercase">Recall Order</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Cart & Actions -->
      <div class="w-80 lg:w-96 bg-white rounded-3xl shadow-lg flex flex-col overflow-hidden border border-slate-100">
        <div class="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h2 class="font-bold text-slate-800">Current Order</h2>
          <span class="px-2 py-1 bg-slate-200 text-slate-600 rounded text-[10px] font-black tracking-widest">#{{currentInvoiceId}}</span>
        </div>

        <div class="flex-1 overflow-y-auto p-4 flex flex-col gap-3 custom-scrollbar">
          <div *ngIf="cart().length === 0" class="flex-1 flex flex-col items-center justify-center text-slate-300">
             <svg xmlns="http://www.w3.org/2000/svg" class="w-16 h-16 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
             <p class="text-sm font-medium">Add items to start</p>
          </div>

          <div *ngFor="let item of cart()" class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors group">
            <img [src]="item.product.image" class="w-12 h-12 rounded-xl object-cover" />
            <div class="flex-1 min-w-0">
              <h4 class="text-xs font-bold text-slate-700 truncate">{{item.product.name}}</h4>
              <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{{item.product.price | currency}}</p>
            </div>
            <div class="flex items-center gap-2">
              <button (click)="changeQty(item, -1)" class="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-all">-</button>
              <span class="text-xs font-black w-4 text-center">{{item.quantity}}</span>
              <button (click)="changeQty(item, 1)" class="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-all">+</button>
            </div>
          </div>
        </div>

        <div class="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
          <div class="space-y-1">
            <div class="flex justify-between text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              <span>Subtotal</span>
              <span>{{subtotal() | currency}}</span>
            </div>
            <div class="flex justify-between text-2xl font-black text-slate-900 pt-1">
              <span>Total</span>
              <span>{{subtotal() | currency}}</span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <button (click)="suspendInvoice()" [disabled]="cart().length === 0" class="py-4 rounded-2xl bg-white border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-100 transition-all disabled:opacity-50">
              SUSPEND
            </button>
            <button (click)="completePayment('cash')" [disabled]="cart().length === 0" class="py-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 disabled:opacity-50">
              CASH
            </button>
            <button (click)="completePayment('electronic')" [disabled]="cart().length === 0" class="col-span-2 py-4 rounded-2xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 disabled:opacity-50 uppercase tracking-widest">
              Electronic Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class POSComponent {
  @Input() type: 'local' | 'takeaway' = 'local';

  categories = ['All', 'Pizza', 'Burgers', 'Salads', 'Drinks', 'Sides'];
  selectedCategory = 'All';
  searchQuery = '';
  currentMode: 'catalog' | 'suspended' = 'catalog';

  cart = signal<InvoiceItem[]>([]);
  currentInvoiceId = Math.random().toString(36).substr(2, 6).toUpperCase();

  subtotal = computed(() => this.cart().reduce((acc, item) => acc + (item.product.price * item.quantity), 0));

  filteredProducts = computed(() => {
    let prods = this.service.products();
    if (this.selectedCategory !== 'All') prods = prods.filter(p => p.category === this.selectedCategory);
    if (this.searchQuery) prods = prods.filter(p => p.name.toLowerCase().includes(this.searchQuery.toLowerCase()));
    return prods;
  });

  suspendedInvoices = computed(() => this.service.invoices().filter(i => i.status === 'suspended' && i.type === this.type));

  constructor(public service: RestaurantService) {}

  addToCart(product: Product) {
    const existing = this.cart().find(i => i.product.id === product.id);
    if (existing) {
      this.cart.update(prev => prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      this.cart.update(prev => [...prev, { product, quantity: 1 }]);
    }
  }

  changeQty(item: InvoiceItem, delta: number) {
    if (item.quantity + delta <= 0) {
      this.cart.update(prev => prev.filter(i => i.product.id !== item.product.id));
    } else {
      this.cart.update(prev => prev.map(i => i.product.id === item.product.id ? { ...i, quantity: i.quantity + delta } : i));
    }
  }

  suspendInvoice() {
    this.service.addInvoice({
      id: this.currentInvoiceId,
      items: [...this.cart()],
      status: 'suspended',
      total: this.subtotal(),
      type: this.type,
      timestamp: new Date()
    });
    this.resetPOS();
  }

  resumeInvoice(id: string) {
    const inv = this.service.resumeInvoice(id);
    if (inv) {
      this.cart.set(inv.items);
      this.currentInvoiceId = inv.id;
      this.currentMode = 'catalog';
    }
  }

  completePayment(method: 'cash' | 'electronic') {
    this.service.addInvoice({
      id: this.currentInvoiceId,
      items: [...this.cart()],
      status: 'completed',
      paymentMethod: method,
      total: this.subtotal(),
      type: this.type,
      timestamp: new Date()
    });
    this.resetPOS();
  }

  resetPOS() {
    this.cart.set([]);
    this.currentInvoiceId = Math.random().toString(36).substr(2, 6).toUpperCase();
  }
}

// service/menu.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ApiResponse, KitchenDepartment,ProductMenu, ProductSize  } from 'app/routes/models/models';
import { Product } from 'app/routes/models/models';


export interface productDept{
  id: number,
  products: Product[]
}

@Injectable({
  providedIn: 'root'
})
export class MenuItemService {

  private _kitchenDepartment$ = new BehaviorSubject<KitchenDepartment[]>([]);
  kitchenDepartment$ :  Observable<KitchenDepartment[]> = this._kitchenDepartment$.asObservable();


  private _productAllDepartment$ = new BehaviorSubject<productDept[]>([]);
  productAllDepartment$ :  Observable<productDept[]> = this._productAllDepartment$.asObservable();



  private _productDepartment$ = new BehaviorSubject<Product[]>([]);
  productDepartment$ :  Observable<Product[]> = this._productDepartment$.asObservable();



  private _productSize$ = new BehaviorSubject<ProductSize[]>([]);
  productSize$ :  Observable<ProductSize[]> = this._productSize$.asObservable();


  constructor(private http: HttpClient) {}

  getDepartments(): Observable<ApiResponse<KitchenDepartment[]>> {
    return this.http.get<ApiResponse<KitchenDepartment[]>>(`/MenuOrder/GetAllKitchenDeptName`).pipe(
      tap( response => {
     this._kitchenDepartment$.next(response.data);
      })
      // map(response => this.mapDepartments(response)
    );
  }


  getAllProducts(): Observable<ProductMenu[]> {
    const prod = this._productDepartment$.value
    return this.http.get<any[]>(`/products/GetProducts`).pipe(
      map(response => this.mapProducts(response))
    );
  }


  getProductsByDepartment(deptId: number): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`/products/department/$${deptId}`).pipe(

      tap(response =>
      {
        this._productDepartment$.next(response.data);
      })

    );
  }


  getProductById(productId: number): Observable<ProductMenu> {
    return this.http.get<any>(`/products/${productId}`).pipe(
      map(response => this.mapSingleProduct(response))
    );
  }


  getProductSizes(productSizeId: number): Observable<ApiResponse<ProductSize[]>> {
    return this.http.get<ApiResponse<ProductSize[]>>(`/productsizes/$${productSizeId}`).pipe(
        tap(response =>
      {
        this._productSize$.next(response.data);
      })
    );
  }


  searchProducts(query: string): Observable<ProductMenu[]> {
    return this.http.get<any[]>(`/products/search?q=${query}`).pipe(
      map(response => this.mapProducts(response))
    );
  }


  private mapDepartments(response: any[]): KitchenDepartment[] {
    if (!Array.isArray(response)) return [];

    return response.map(item => ({
      id: item.kitchenDepartmentId || item.id || 0,
      name: item.name || item.departmentName || '',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      isActive: item.isActive ?? true
    }));
  }

  private mapProducts(response: any[]): ProductMenu[] {
    if (!Array.isArray(response)) return [];

    return response.map(item => ({
      id: item.id || item.productId || 0,
      departmentId: item.kitchenDepartmentId || item.departmentId || 0,
      name: item.name || item.productName || '',
      nameAr: item.nameAr || item.productNameAr || item.name || '',
      description: item.description || item.productDescription || '',
      imageUrl: item.imageUrl || item.productImage || '',
      basePrice: item.basePrice || item.price || 0,
      isAvailable: item.isAvailable ?? true,
      isPopular: item.isPopular ?? false,
      preparationTime: item.preparationTime || 0,
      calories: item.calories || 0,
      allergens: item.allergens || [],
      productSizes: this.mapSizesArray(item.productSizes || item.sizes || [])
    }));
  }

  private mapSingleProduct(item: any): ProductMenu {
    if (!item) {
      return {
        id: 0,
        departmentId: 0,
        name: '',
        description: '',
        imageUrl: '',
        basePrice: 0,
        isAvailable: true,
        isPopular: false,
        productSizes: []
      };
    }

    return {
      id: item.id || item.productId || 0,
      departmentId: item.kitchenDepartmentId || item.departmentId || 0,
      name: item.name || item.productName || '',
      nameAr: item.nameAr || item.productNameAr || item.name || '',
      description: item.description || item.productDescription || '',
      imageUrl: item.imageUrl || item.productImage || '',
      basePrice: item.basePrice || item.price || 0,
      isAvailable: item.isAvailable ?? true,
      isPopular: item.isPopular ?? false,
      preparationTime: item.preparationTime || 0,
      calories: item.calories || 0,
      allergens: item.allergens || [],
      productSizes: this.mapSizesArray(item.productSizes || item.sizes || [])
    };
  }

  private mapSizes(response: any[]): ProductSize[] {
    return this.mapSizesArray(response);
  }

  private mapSizesArray(sizes: any[]): ProductSize[] {
    if (!Array.isArray(sizes)) return [];

    return sizes.map(item => ({
      id: item.id || item.sizeId || 0,
      productId: item.productId || 0,
      name: item.name || " ",
      description: item.description || item.sizeDescription || '',
      quantityInUnit: item.quantityInUnit || 1,
      basePrice: item.basePrice || item.price || 0,
      isAvailable: item.isAvailable ?? true
    }));
  }
}

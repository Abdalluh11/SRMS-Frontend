import { Injectable } from '@angular/core';
import { CrudService } from 'app/routes/crud-page-requirement/crud-service';
import { BankFormDto } from 'app/routes/models/models';

@Injectable({
  providedIn: 'root',
})
export class BankService extends CrudService<BankFormDto> {}

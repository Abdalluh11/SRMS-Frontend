import { Component } from '@angular/core';
import { NgxPermissionsModule } from 'ngx-permissions';



@Component({
  selector: 'app-teachers',
  standalone: true,
  imports:[NgxPermissionsModule],
  templateUrl: './teachers.component.html',
  styleUrl: './teachers.component.scss'
})
export class TeachersComponent {

opendeleteDialog() {
console.log("this delete teacher");
}
opendisplayDialog() {
console.log("this display teachers");
}

openeditDialog() {
console.log("this edit teachers");
}
openAddDialog() {
console.log("this add teachers");
}





}

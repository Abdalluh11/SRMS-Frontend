import { Component } from '@angular/core';
import { NgxPermissionsModule } from 'ngx-permissions';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [NgxPermissionsModule],
  templateUrl: './students.component.html',
  styleUrl: './students.component.scss'
})
export class StudentsComponent {

opendeleteDialog() {
console.log("this delete student");
}
opendisplayDialog() {
console.log("this display student");
}

openeditDialog() {
console.log("this edit student");
}
openAddDialog() {
console.log("this add student");
}





}

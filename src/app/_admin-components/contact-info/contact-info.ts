import { Component, OnInit, signal } from '@angular/core';
import { contactInfoDto } from '../../_models/contactInfoDto';
import { ContactInfoService } from '../../_services/contact-info-service';
import { AuthService } from '../../_services/auth-service';
import { SweetalertService } from '../../_services/sweetalert-service';
declare const alertify:any;

@Component({
  selector: 'app-contact-info',
  standalone: false,
  templateUrl: './contact-info.html',
  styleUrl: './contact-info.css',
})
export class ContactInfo implements OnInit{

  contactInfos = signal<contactInfoDto[]>([]);
  newContactInfo: contactInfoDto= new contactInfoDto();
  editContactInfo: contactInfoDto= new contactInfoDto();
  errors = signal<Record<string, string>[]>([]);


  ngOnInit(): void{
    this.getcontactInfos();
  }

  constructor(private contactInfoService:ContactInfoService,
              private authService: AuthService,
              private swal: SweetalertService
  ){

  }

  getcontactInfos(){
    this.contactInfoService.getAll().subscribe({
      next: result=> this.contactInfos.set(result.data),
      error: result=>alertify.error("An Error Occured!")
    })
  }

  create(){
    this.errors.set([]);
    this.contactInfoService.create(this.newContactInfo).subscribe({
       next: result => this.contactInfos.update(list => [...list, result.data]),
       error: result => {
        if (result.status === 400 && Array.isArray(result.error?.errors) && result.error.errors.length > 0) {
          this.errors.set(result.error.errors);
          return;
        }

        alertify.error("An Error Occured!");
       },
       complete: ()=> alertify.success("Contact Info Created!")
    })
  }

  onSelected(model: contactInfoDto){
    this.errors.set([]);
    this.editContactInfo = { ...model };
  }

update(){
  this.errors.set([]);
  this.contactInfoService.update(this.editContactInfo).subscribe({
    error: result=>{
      if (result.status === 400 && Array.isArray(result.error?.errors)) {
        this.errors.set(result.error.errors);
        return;
      }
      alertify.error("An Error Occured!");
    },
    complete: () => {
      alertify.success("Contact Info Updated!");
      this.getcontactInfos();
    }
  })
}

async delete(id){

  const isConfirmed = await this.swal.areYouSure();

  if(isConfirmed){
  this.contactInfoService.delete(id).subscribe({
  error: result => alertify.error("An Error Occured!"),
  complete: ()=>{alertify.success("Contact Info Deleted!");
    this.getcontactInfos();
  }
  })

}
else{
 console.log("Delete Reverted!")
}
}
}

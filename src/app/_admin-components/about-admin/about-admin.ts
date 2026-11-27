import { Component, OnInit, signal } from '@angular/core';
import { aboutDto } from '../../_models/aboutDto';
import { AboutService } from '../../_services/about-service';
import { AuthService } from '../../_services/auth-service';
import { SweetalertService } from '../../_services/sweetalert-service';
declare const alertify: any;
@Component({
  selector: 'app-about-admin',
  standalone: false,
  templateUrl: './about-admin.html',
  styleUrl: './about-admin.css',
})
export class AboutAdmin implements OnInit{



   abouts = signal<aboutDto[]>([]);
  newAbout: aboutDto= new aboutDto();
  editAbout: aboutDto= new aboutDto();
  errors = signal<Record<string, string>[]>([]);


  ngOnInit(): void{
    this.getAbouts();
  }

  constructor(private aboutService:AboutService,
              private authService: AuthService,
              private swal: SweetalertService
  ){

  }

  getAbouts(){
    this.aboutService.getAll().subscribe({
      next: result=> this.abouts.set(result.data),
      error: result=>alertify.error("An Error Occured!")
    })
  }

  create(){
    this.errors.set([]);
    this.aboutService.create(this.newAbout).subscribe({
       next: result => this.abouts.update(list => [...list, result.data]),
       error: result => {
        if (result.status === 400 && Array.isArray(result.error?.errors) && result.error.errors.length > 0) {
          this.errors.set(result.error.errors);
          return;
        }

        alertify.error("An Error Occured!");
       },
       complete: ()=> alertify.success("About Created!")
    })
  }

  onSelected(model: aboutDto){
    this.errors.set([]);
    this.editAbout = { ...model };
  }

update(){
  this.errors.set([]);
  this.aboutService.update(this.editAbout).subscribe({
    error: result=>{
      if (result.status === 400 && Array.isArray(result.error?.errors)) {
        this.errors.set(result.error.errors);
        return;
      }
      alertify.error("An Error Occured!");
    },
    complete: () => {
      alertify.success("About Updated!");
      this.getAbouts();
    }
  })
}

async delete(id){

  const isConfirmed = await this.swal.areYouSure();

  if(isConfirmed){
  this.aboutService.delete(id).subscribe({
  error: result => alertify.error("An Error Occured!"),
  complete: ()=>{alertify.success("About Deleted!");
    this.getAbouts();
  }
  })

}
else{
 console.log("Delete Reverted!")
}
}
}

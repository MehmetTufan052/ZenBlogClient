import { Component, OnInit, signal } from '@angular/core';
import { socialDto } from '../../_models/socialDto';
import { SocialService } from '../../_services/social-service';
import { AuthService } from '../../_services/auth-service';
import { SweetalertService } from '../../_services/sweetalert-service';
declare const alertify: any;
@Component({
  selector: 'app-social',
  standalone: false,
  templateUrl: './social.html',
  styleUrl: './social.css',
})
export class Social implements OnInit{



   socials = signal<socialDto[]>([]);
  newSocial: socialDto= new socialDto();
  editSocial: socialDto= new socialDto();
  errors = signal<Record<string, string>[]>([]);


  ngOnInit(): void{
    this.getSocials();
  }

  constructor(private socialService:SocialService,
              private authService: AuthService,
              private swal: SweetalertService
  ){

  }

  getSocials(){
    this.socialService.getAll().subscribe({
      next: result=> this.socials.set(result.data),
      error: result=>alertify.error("An Error Occured!")
    })
  }

  create(){
    this.errors.set([]);
    this.socialService.create(this.newSocial).subscribe({
       next: result => this.socials.update(list => [...list, result.data]),
       error: result => {
        if (result.status === 400 && Array.isArray(result.error?.errors) && result.error.errors.length > 0) {
          this.errors.set(result.error.errors);
          return;
        }

        alertify.error("An Error Occured!");
       },
       complete: ()=> alertify.success("Social Created!")
    })
  }

  onSelected(model: socialDto){
    this.errors.set([]);
    this.editSocial = { ...model };
  }

update(){
  this.errors.set([]);
  this.socialService.update(this.editSocial).subscribe({
    error: result=>{
      if (result.status === 400 && Array.isArray(result.error?.errors)) {
        this.errors.set(result.error.errors);
        return;
      }
      alertify.error("An Error Occured!");
    },
    complete: () => {
      alertify.success("Social Updated!");
      this.getSocials();
    }
  })
}

async delete(id){

  const isConfirmed = await this.swal.areYouSure();

  if(isConfirmed){
  this.socialService.delete(id).subscribe({
  error: result => alertify.error("An Error Occured!"),
  complete: ()=>{alertify.success("Social Deleted!");
    this.getSocials();
  }
  })

}
else{
 console.log("Delete Reverted!")
}
}
}

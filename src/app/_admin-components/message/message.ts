import { Component, signal, OnInit } from '@angular/core';
import { messageDto } from '../../_models/messageDto';
import { MessageService } from '../../_services/message-service';
import { AuthService } from '../../_services/auth-service';
import { SweetalertService } from '../../_services/sweetalert-service';

declare const alertify:any;

@Component({
  selector: 'app-message',
  standalone: false,
  templateUrl: './message.html',
  styleUrl: './message.css',
})
export class Message implements OnInit{



  messages = signal<messageDto[]>([]);
    readMessages = signal<messageDto[]>([]);
  activeTab = signal<'unread' | 'read'>('unread');
  unreadMessages = signal<messageDto[]>([]);
  newMessage: messageDto= new messageDto();
  editMessage: messageDto= new messageDto();
  errors = signal<Record<string, string>[]>([]);


  ngOnInit(): void{
    this.getmessages();
    this.getUnReadMessages();
    this.getReadMessages();
  }

  constructor(private messageService:MessageService,
              private authService: AuthService,
              private swal: SweetalertService
  ){

  }

  getmessages(){
    this.messageService.getAll().subscribe({
      next: result=> this.messages.set(result.data),
      error: result=>alertify.error("An Error Occured!")
    })
  }

  getUnReadMessages(){
    this.messageService.getUnreadMessages().subscribe({
      next: result=> this.unreadMessages.set(result.data),
      error: result=>alertify.error("An Error Occured!")
    })
  }
  getReadMessages(){
    this.messageService.getReadMessages().subscribe({
      next: result=> this.readMessages.set(result.data),
      error: result=>alertify.error("An Error Occured!")
    })
  }

  create(){
    this.errors.set([]);
    this.messageService.create(this.newMessage).subscribe({
       next: result => this.messages.update(list => [...list, result.data]),
       error: result => {
        if (result.status === 400 && Array.isArray(result.error?.errors) && result.error.errors.length > 0) {
          this.errors.set(result.error.errors);
          return;
        }

        alertify.error("An Error Occured!");
       },
       complete: ()=> alertify.success("Message Created!")
    })
  }

  onSelected(model: messageDto){

    this.editMessage = { ...model };

    this.editMessage.isRead=true;

    this.messageService.update(this.editMessage).subscribe({
      error: result=>console.log(result.error),
      complete: ()=> {this.getReadMessages();
        this.getUnReadMessages();
      }
    })
  }

update(){
  this.errors.set([]);
  this.messageService.update(this.editMessage).subscribe({
    error: result=>{
      if (result.status === 400 && Array.isArray(result.error?.errors)) {
        this.errors.set(result.error.errors);
        return;
      }
      alertify.error("An Error Occured!");
    },
    complete: () => {
      alertify.success("Message Updated!");
      this.getmessages();
    }
  })
}

async delete(id){

  const isConfirmed = await this.swal.areYouSure();

  if(isConfirmed){
  this.messageService.delete(id).subscribe({
  error: result => alertify.error("An Error Occured!"),
  complete: ()=>{alertify.success("Message Deleted!");
    this.getmessages();
    this.getUnReadMessages();
    this.getReadMessages();
  }
  })

}
else{
 console.log("Delete Reverted!")
}
}
}

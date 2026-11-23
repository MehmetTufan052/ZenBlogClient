import { Component, signal } from '@angular/core';
import { CommentService } from '../../_services/comment-service';
import { SweetalertService } from '../../_services/sweetalert-service';
import { CommentDto } from '../../_models/commentDto';
import { HttpErrorResponse } from '@angular/common/http';
declare const alertify:any;

@Component({
  selector: 'app-comment',
  standalone: false,
  templateUrl: './comment.html',
  styleUrl: './comment.css',
})
export class Comment {


  constructor(private commentService:CommentService,
              private swal:SweetalertService
  ){
    this.getComments();
  }

   comments = signal<CommentDto[]>([]);
  newcomments: CommentDto=new CommentDto();
  editcomments:any = {};
  errors = signal<{ commentsName?: string }[]>([]);

  getComments() {
    this.commentService.getAll().subscribe({
      next: result => this.comments.set(result.data),
      error: result => console.log(result),
    });
  }

  async delete(id){

    const isConfirmed = await  this.swal.areYouSure();

    if(isConfirmed){
    this.commentService.delete(id).subscribe({
      error: result => {console.error(result.error);
        alertify.error("An Error Occured!")
      },
      complete: () => {alertify.success("comments Deleted!");
        this.getComments();
      }
    })
    }
    else{
      console.log("Delete Reverted")
    }

    }

    private handleSaveError(result: HttpErrorResponse) {
      if (result.status === 400 && Array.isArray(result.error?.errors)) {
        this.errors.set(result.error.errors);
        if (this.errors().some(error => error.commentsName)) {
          return;
        }
      }

      alertify.error("An Error Occured!");
    }

}

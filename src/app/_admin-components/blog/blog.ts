import { CategoryService } from './../../_services/category-service';
import { Component, OnInit, signal } from '@angular/core';
import { BlogService } from '../../_services/blog-service';
import { SweetalertService } from '../../_services/sweetalert-service';
import { BlogDto } from '../../_models/blog';
import { CategoryDto } from '../../_models/category';
import { AuthService } from '../../_services/auth-service';
declare const alertify:any;
@Component({
  selector: 'app-blog',
  standalone: false,
  templateUrl: './blog.html',
  styleUrl: './blog.css',
})
export class Blog implements OnInit {
  constructor(private blogService: BlogService,
              private swal: SweetalertService,
              private categoryService: CategoryService,
              private authService: AuthService
  ){}

  blogs:BlogDto[];
  categories = signal<CategoryDto[]>([]);
  newBlog: BlogDto= new BlogDto();
  editBlog:any= {};
  errors = signal<Partial<Record<'Title' | 'CoverImage' | 'BlogImage' | 'Description' | 'UserId' | 'CategoryId', string>>[]>([]);
  ngOnInit(): void{
    this.getBlogs();
    this.getCategories();
  }

  getBlogs(){
    this.blogService.getAll().subscribe({
      next: result=> this.blogs=result.data,
      error: result=>alertify.error("An Error Occured!")
    })
  }

  create(){
    this.errors.set([]);
    let decodedToken=this.authService.decodeToken();
    this.newBlog.userId= decodedToken.sub;

    this.blogService.create(this.newBlog).subscribe({
       next: result => this.blogs.push(result.data),
       error: result => {
        if (result.status === 400 && Array.isArray(result.error?.errors) && result.error.errors.length > 0) {
          this.errors.set(result.error.errors);
          return;
        }

        alertify.error("An Error Occured!");
       },
       complete: ()=> {alertify.success("Blog Created!");
       setTimeout(()=>{
            location.reload();
          },1000)
        }

    })
  }

  getCategories(){
    this.categoryService.getCategories().subscribe({
      next: result => this.categories.set(result.data)
    })
  }

  onSelected(blog){
this.editBlog=blog;
  }

update(){
   let decodedToken=this.authService.decodeToken();
    this.editBlog.userId= decodedToken.sub;
  this.blogService.update(this.editBlog).subscribe({
    error: result=>{alertify.error("An Error Occured!");
      this.errors.set(result.error.errors)
    },
    complete: () => {alertify.success("Blog Updated!");

      setTimeout(()=>{
            location.reload();
          },1000);


    }
  })
}

async delete(id){

  const isConfirmed = await this.swal.areYouSure();

  if(isConfirmed){
  this.blogService.delete(id).subscribe({
  error: result => alertify.error("An Error Occured!"),
  complete: ()=>{alertify.success("Blog Deleted!");
    this.getBlogs();
  }
  })

}
else{
 console.log("Delete Reverted!")
}
}
}

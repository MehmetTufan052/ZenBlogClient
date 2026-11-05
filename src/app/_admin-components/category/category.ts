import { Sweetalert } from '../../_services/sweetalert';
import { CategoryDto } from './../../_models/category';
import { CategoryService } from './../../_services/category-service';
import { Component, signal } from '@angular/core';
declare const alertify :any;

@Component({
  selector: 'admin-category',
  standalone: false,
  templateUrl: './category.html',
  styleUrl: './category.css',
})
export class Category {


  constructor(private categoryService: CategoryService,
              private swal:Sweetalert
  ) {
    this.getCategories();
  }

  categories = signal<CategoryDto[]>([]);
  newCategory: CategoryDto=new CategoryDto();
  errors = signal<{ propertyName: string; errorMessage: string }[]>([]);

  getCategories() {
    this.categoryService.getCategories().subscribe({
      next: result => this.categories.set(result.data),
      error: result => console.log(result),
    });
  }

  createCategory(){
      this.categoryService.create(this.newCategory).subscribe({
        next: result =>
  this.categories.update(items => [...items, result.data]),
        error:result =>{
          alertify.error("An Error Occured!")

          if(result.status===400){
            console.log(result.error)
            this.errors.set(result.error.errors);
          }
        },
        complete: () =>{
          alertify.success("Category Created!");
          setTimeout(()=>{
            location.reload();
          },1000)

        }
      })
  }

  delete(id){

    const isConfirmed = this.swal.areYouSure();

    if(isConfirmed){
    this.categoryService.delete(id).subscribe({
      error: result => {console.error(result.error);
        alertify.error("An Error Occured!")
      },
      complete: () => {alertify.success("Category Deleted!");
        this.getCategories();
      }
    })
    }
    else{
      console.log("Delete Reverted")
    }

    }
  }


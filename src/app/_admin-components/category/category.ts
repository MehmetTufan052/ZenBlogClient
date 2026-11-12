import { SweetalertService } from '../../_services/sweetalert-service';
import { CategoryDto } from './../../_models/category';
import { CategoryService } from './../../_services/category-service';
import { HttpErrorResponse } from '@angular/common/http';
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
              private swal:SweetalertService
  ) {
    this.getCategories();
  }

  categories = signal<CategoryDto[]>([]);
  newCategory: CategoryDto=new CategoryDto();
  editCategory:any = {};
  errors = signal<{ CategoryName?: string }[]>([]);

  getCategories() {
    this.categoryService.getCategories().subscribe({
      next: result => this.categories.set(result.data),
      error: result => console.log(result),
    });
  }

  createCategory(){
      this.errors.set([]);
      this.categoryService.create(this.newCategory).subscribe({
        next: result =>
  this.categories.update(items => [...items, result.data]),
        error: result => this.handleSaveError(result),
        complete: () =>{
          alertify.success("Category Created!");
          setTimeout(()=>{
            location.reload();
          },1000)

        }
      })
  }

  async delete(id){

    const isConfirmed = await  this.swal.areYouSure();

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

    update(){
      this.errors.set([]);
      this.categoryService.update(this.editCategory).subscribe({
        error: result => this.handleSaveError(result),
        complete: () =>{
          alertify.success("Category Updated!")
          setTimeout(()=>{
            location.reload();
          },1000)
        }
      })
    }

    onSelected(model: CategoryDto){
      this.errors.set([]);
      this.editCategory=model;
    }

    private handleSaveError(result: HttpErrorResponse) {
      if (result.status === 400 && Array.isArray(result.error?.errors)) {
        this.errors.set(result.error.errors);
        if (this.errors().some(error => error.CategoryName)) {
          return;
        }
      }

      alertify.error("An Error Occured!");
    }

  }


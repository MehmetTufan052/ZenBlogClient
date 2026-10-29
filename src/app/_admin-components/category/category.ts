import { CategoryDto } from '../../_models/category';
import { CategoryService } from './../../_services/category-service';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'admin-category',
  standalone: false,
  templateUrl: './category.html',
  styleUrl: './category.css',
})
export class Category {
  categories = signal<CategoryDto[]>([]);

  constructor(private categoryService: CategoryService) {
    this.getCategories();
  }

  getCategories() {
    this.categoryService.getCategories().subscribe({
      next: result => this.categories.set(result.data),
      error: result => console.log(result),
    });
  }

}

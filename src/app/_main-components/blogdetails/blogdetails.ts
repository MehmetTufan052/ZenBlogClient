import { ActivatedRoute } from '@angular/router';
import { BlogService } from './../../_services/blog-service';
import { Component,signal } from '@angular/core';
import { BlogDto } from '../../_models/blog';

@Component({
  selector: 'app-blogdetails',
  standalone: false,
  templateUrl: './blogdetails.html',
  styleUrl: './blogdetails.css',
})
export class Blogdetails {
  blog = signal<BlogDto | undefined>(undefined);
 latestBlogs = signal<BlogDto[]>([]);
  constructor(private blogService:BlogService,
              private route: ActivatedRoute
  ){
    this.getBlogById();
    this.getLatestBlogs();
  }



  getBlogById(){
    this.blogService.getBlogById(this.route.snapshot.params["id"]).subscribe({
      next: result => this.blog.set(result.data)
    })
  }

  getLatestBlogs(){
    this.blogService.getLatest5Blogs().subscribe({
      next: result => this.latestBlogs.set(result.data)
    })
  }
}

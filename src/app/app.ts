import { Component, signal } from '@angular/core';
import { Blog } from './_models/blog';
declare const alertify :any;

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('ZenBlogClient');

ngOnInit(): void {
  alertify.set('notifier','position','top-right')
}


}

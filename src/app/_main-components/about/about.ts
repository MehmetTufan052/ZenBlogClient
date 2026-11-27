import { Component, OnInit, signal } from '@angular/core';
import { AboutService } from '../../_services/about-service';
import { aboutDto } from '../../_models/aboutDto';

@Component({
  selector: 'app-about',
  standalone: false,
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements OnInit {

  abouts = signal<aboutDto[]>([]);

  constructor(private aboutService: AboutService) {

  }

  ngOnInit(): void {
    this.getAbouts();
  }

  getAbouts() {
    this.aboutService.getAll().subscribe({
      next: result => this.abouts.set(result.data),
      error: result => console.log(result.error)
    })
  }
}

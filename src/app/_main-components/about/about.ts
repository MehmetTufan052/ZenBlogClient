import { Component, OnInit, signal } from '@angular/core';
import { AboutService } from '../../_services/about-service';
import { aboutDto } from '../../_models/aboutDto';
import { TeamMemberService } from '../../_services/team-member-service';
import { teamMemberDto } from '../../_models/teamMemberDto';

@Component({
  selector: 'app-about',
  standalone: false,
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements OnInit {

  abouts = signal<aboutDto[]>([]);
  teamMembers = signal<teamMemberDto[]>([]);

  constructor(private aboutService: AboutService, private teamMemberService: TeamMemberService) {

  }

  ngOnInit(): void {
    this.getAbouts();
    this.getTeamMembers();
  }

  getAbouts() {
    this.aboutService.getAll().subscribe({
      next: result => this.abouts.set(result.data),
      error: result => console.log(result.error)
    })
  }

  getTeamMembers() {
    this.teamMemberService.getAll().subscribe({
      next: result => this.teamMembers.set(result.data),
      error: result => console.log(result.error)
    })
  }
}

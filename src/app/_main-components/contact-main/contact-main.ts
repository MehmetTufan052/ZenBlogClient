import { Component, OnInit, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ContactInfoService } from '../../_services/contact-info-service';
import { contactInfoDto } from '../../_models/contactInfoDto';

@Component({
  selector: 'app-contact-main',
  standalone: false,
  templateUrl: './contact-main.html',
  styleUrl: './contact-main.css',
})
export class ContactMain implements OnInit {

  contactInfos = signal<contactInfoDto[]>([]);

  constructor(private contactInfoService: ContactInfoService,
              private sanitizer: DomSanitizer) {

  }

  ngOnInit(): void {
    this.getContactInfos();
  }

  getContactInfos() {
    this.contactInfoService.getAll().subscribe({
      next: result => this.contactInfos.set(result.data),
      error: result => console.log(result.error)
    })
  }

  safeMapUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}

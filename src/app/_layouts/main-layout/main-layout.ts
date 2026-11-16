import { AfterViewInit, Component, OnInit } from '@angular/core';
import { AuthService } from '../../_services/auth-service';
import AOS from 'aos';

@Component({
  selector: 'main-layout',
  standalone: false,
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout implements OnInit, AfterViewInit {
scrollToTop($event: PointerEvent) {
throw new Error('Method not implemented.');
}

  constructor(private authService: AuthService){}


  isMobileMenuOpen = false;

  ngOnInit() {
    // Initialize AOS
    AOS.init({
      duration: 1000,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });

    // Handle scroll top button
    window.addEventListener('scroll', () => {
      const scrollTop = document.querySelector('.scroll-top');
      if (scrollTop) {
        if (window.scrollY > 100) {
          scrollTop.classList.add('active');
        } else {
          scrollTop.classList.remove('active');
        }
      }
    });
  }

  ngAfterViewInit() {
    // Remove preloader after view is initialized
    const preloader = document.querySelector('#preloader');
    if (preloader) {
      preloader.remove();
    }
  }



  getFullName(){
    let decodedToken = this.authService.decodeToken();

    return decodedToken.fullName;
  }

  loggedIn(){
    return this.authService.loggedIn();
  }

  mobileMenuOpen = false;

}

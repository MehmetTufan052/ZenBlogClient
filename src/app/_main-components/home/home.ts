import {
  afterNextRender, AfterViewInit, Component, DestroyRef, ElementRef, inject, Injector, OnInit,
  signal, ViewChild
} from '@angular/core';
import Swiper from 'swiper';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import AOS from 'aos';
import { BlogService } from '../../_services/blog-service';
import { BlogDto } from '../../_models/blog';
import { CategoryService } from '../../_services/category-service';
import { CategoryDto } from '../../_models/category';



@Component({
  selector: 'home',
  standalone: false,
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit, AfterViewInit  {
  @ViewChild('blogSlider') private blogSlider!: ElementRef<HTMLElement>;
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private swiper?: Swiper;
  isMobileMenuOpen = false;
  readonly latestBlogs = signal<BlogDto[]>([]);
  readonly categoriesWithBlogs = signal<CategoryDto[]>([]);

  constructor(private blogService: BlogService,
              private categoryService: CategoryService
  ){

  }

ngOnInit() {

  this.getLatest5Blogs();
  this.getCategoriesWithBlogs();



    // Initialize AOS
    AOS.init({
      duration: 1000,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });

    this.destroyRef.onDestroy(() => this.swiper?.destroy());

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

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    const navmenu = document.querySelector('#navmenu');
    if (navmenu) {
      if (this.isMobileMenuOpen) {
        navmenu.classList.add('mobile-nav-active');
      } else {
        navmenu.classList.remove('mobile-nav-active');
      }
    }
  }

  getLatest5Blogs(){
    this.blogService.getLatest5Blogs().subscribe({
      next: result => {
        if (this.destroyRef.destroyed) return;

        this.latestBlogs.set(result.data);
        afterNextRender(() => this.initializeSlider(), { injector: this.injector });
      }
    })
  }

  private initializeSlider() {
    this.swiper?.destroy();
    this.swiper = undefined;
    const slideCount = this.latestBlogs().length;
    if (!slideCount) return;

    const hasMultipleSlides = slideCount > 1;
    this.swiper = new Swiper(this.blogSlider.nativeElement, {
      modules: [Navigation, Pagination, Autoplay],
      loop: hasMultipleSlides,
      speed: 600,
      autoplay: hasMultipleSlides ? {
        delay: 5000,
        disableOnInteraction: false
      } : false,
      slidesPerView: 1,
      pagination: {
        el: '.swiper-pagination',
        type: 'bullets',
        clickable: true
      },
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev'
      }
    });
  }

  getCategoriesWithBlogs(){
    this.categoryService.getCategories().subscribe({
      next: result => {
        this.categoriesWithBlogs.set(result.data);
        afterNextRender(() => AOS.refreshHard(), { injector: this.injector });
      }
    })
  }




}

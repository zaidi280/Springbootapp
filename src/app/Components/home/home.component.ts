import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SpecialiteService } from '../../../Services/specialite.service';
import { Specialite } from '../../../Models/specialite.model';
import { AuthService } from '../authentification/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  specialites: Specialite[] = [];
  loading = false;
  isLoggedIn = false;
  currentUser: any = null;
  roleName: string | undefined;
  
  carouselImages = [
    'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?q=80&w=1600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517520287167-4bbf64a00d66?q=80&w=1600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=1600&auto=format&fit=crop'
  ];

  constructor(
    private specialiteService: SpecialiteService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadSpecialites();
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user || null;
      this.isLoggedIn = !!user;
      const r = typeof user?.role === 'string' ? user?.role : user?.role?.nom;
      this.roleName = r?.toUpperCase();
    });
  }

  loadSpecialites(): void {
    this.loading = true;
    this.specialiteService.findAll().subscribe({
      next: (data) => {
        this.specialites = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des spécialités:', err);
        this.loading = false;
      }
    });
  }

  goToSpecialite(id?: number): void {
    if (id) {
      this.router.navigate(['/specialite', id]);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

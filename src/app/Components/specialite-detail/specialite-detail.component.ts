import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SpecialiteService } from '../../../Services/specialite.service';
import { AuthService } from '../authentification/auth.service';
import { Specialite } from '../../../Models/specialite.model';

@Component({
  selector: 'app-specialite-detail',
  templateUrl: './specialite-detail.component.html',
  styleUrls: ['./specialite-detail.component.css']
})
export class SpecialiteDetailComponent implements OnInit {
  specialite?: Specialite;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private specialiteService: SpecialiteService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadSpecialite(id);
    }
  }

  loadSpecialite(id: number): void {
    this.specialiteService.findById(id).subscribe({
      next: (data) => {
        this.specialite = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}


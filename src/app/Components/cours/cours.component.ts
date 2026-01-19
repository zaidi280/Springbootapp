import { Component, OnInit, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { CoursService } from '../../../Services/cours.service';
import { AuthService } from '../authentification/auth.service';
import { Cours } from '../../../Models/cours.model';

@Component({
  selector: 'app-cours',
  templateUrl: './cours.component.html',
  styleUrls: ['./cours.component.css']
})
export class CoursComponent implements OnInit, OnChanges {
  coursList: Cours[] = [];
  loading = false;
  @Input() groupeId?: number;
  @Input() excludeCourseIds: number[] = [];
  @Input() showNavbar = true;

  constructor(
    private coursService: CoursService,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    // Only load if groupeId is already set (for standalone usage)
    if (this.groupeId) {
      this.loadCours();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Load on ANY groupeId change, including first change from parent binding
    if (changes['groupeId']) {
      this.loadCours();
    }
    // Also reload if excludeCourseIds changes to apply filters
    else if (changes['excludeCourseIds'] && !changes['excludeCourseIds'].firstChange) {
      this.loadCours();
    }
  }

  loadCours(): void {
    // Only load if we have a groupeId, otherwise show empty
    if (!this.groupeId) {
      console.warn('CoursComponent: groupeId is undefined, waiting for parent to bind it');
      this.coursList = [];
      this.loading = false;
      return;
    }

    this.loading = true;
    const source$ = this.groupeId ? this.coursService.findByGroupe(this.groupeId) : this.coursService.findAll();
    source$.subscribe({
      next: (data) => {
        this.coursList = (this.excludeCourseIds && this.excludeCourseIds.length)
          ? data.filter(c => !this.excludeCourseIds.includes(c.id ?? -1))
          : data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading courses:', error);
        this.loading = false;
      }
    });
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}

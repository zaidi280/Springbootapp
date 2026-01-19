import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './Components/authentification/login/login.component';
import { LogoutComponent } from './Components/authentification/logout/logout.component';
import { CoursComponent } from './Components/cours/cours.component';
import { CourDetailComponent } from './Components/cour-detail/cour-detail.component';
import { InscriptionComponent } from './Components/inscription/inscription.component';
import { CalenderComponent } from './Components/calender/calender.component';
import { HomeComponent } from './Components/home/home.component';
import { SpecialiteDetailComponent } from './Components/specialite-detail/specialite-detail.component';
import { DashboardEtudiantComponent } from './Components/dashboard-etudiant/dashboard-etudiant.component';
import { MesCoursComponent } from './Components/mes-cours/mes-cours.component';
import { BulletinComponent } from './Components/bulletin/bulletin.component';
import { MesCourFormateurComponent } from './Components/mes-cour-formateur/mes-cour-formateur.component';
import { DetailCourFormateurComponent } from './Components/detail-cour-formateur/detail-cour-formateur.component';

const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard-etudiant', component: DashboardEtudiantComponent },
  { path: 'mes-cours', component: MesCoursComponent },
  { path: 'mes-cour-formateur', component: MesCourFormateurComponent },
  { path: 'detail-cour-formateur/:id', component: DetailCourFormateurComponent },
  { path: 'bulletin', component: BulletinComponent },
  { path: 'logout', component: LogoutComponent },
  { path: 'specialite/:id', component: SpecialiteDetailComponent },
  { path: 'cours/:id', component: CourDetailComponent },
  { path: 'cour-detail/:id', component: CourDetailComponent },
  { path: 'inscription/:coursId', component: InscriptionComponent },
  { path: 'calender', component: CalenderComponent },
  { path: 'cours', component: CoursComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }


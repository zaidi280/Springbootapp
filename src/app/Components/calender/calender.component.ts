import { Component, OnInit } from '@angular/core';
import { CalendarOptions } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { SeanceCoursService } from '../../../Services/seance-cours.service';
import { SeanceCours } from '../../../Models/seance-cours.model';
import { AuthService } from '../authentification/auth.service';
import { GroupeService } from '../../../Services/groupe.service';
import { EtudiantService } from '../../../Services/etudiant.service';
import { Etudiant } from '../../../Models/etudiant.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-calender',
  templateUrl: './calender.component.html',
  styleUrls: ['./calender.component.css']
})
export class CalenderComponent implements OnInit {
  calendarOptions: CalendarOptions = {
    initialView: 'dayGridMonth',
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay'
    },
    events: [],
    eventClick: this.handleEventClick.bind(this)
  };

  loading = false;
  error?: string;
  currentUser: Etudiant | null = null;
  groupeId: number | null = null;

  constructor(
    private seanceService: SeanceCoursService,
    private authService: AuthService,
    private groupeService: GroupeService,
    private etudiantService: EtudiantService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
  }

  loadCurrentUser(): void {
    this.authService.currentUser$.subscribe(user => {
      console.log('👤 Raw User Object:', user);
      const userRole = (user as any)?.role;
      console.log('📋 User Role:', userRole);
      console.log('🏷️ Role Type:', typeof userRole);
      console.log('🔍 Checking if role matches ETUDIANT...');
      
      // Handle both string role and object role formats
      // @ts-ignore
      const isStudent = user && (userRole === 'ETUDIANT' || userRole?.nom === 'ETUDIANT');
      
      if (isStudent) {
        // If student, fetch full student details to get groupe information
        const uid = (user as any).uid;
        console.log('📥 Fetching full student details for uid:', uid);
        
        this.etudiantService.findById(uid).subscribe({
          next: (fullStudent: Etudiant) => {
            console.log('📦 Full Student Response:', fullStudent);
            console.log('🏷️ Student Groupe:', fullStudent.groupe);
            console.log('🏷️ Student Groupe ID:', fullStudent.groupe?.id);
            
            this.currentUser = fullStudent;
            this.groupeId = fullStudent.groupe?.id || null;
            console.log('✅ Student detected - Group ID:', this.groupeId);
            console.log('👥 Full Student Object:', fullStudent);
            this.loadSeances();
          },
          error: (err) => {
            console.error('❌ Error fetching student details:', err);
            this.currentUser = user as Etudiant;
            this.loadSeances();
          }
        });
      } else {
        console.log('❌ Non-student user, loading all seances');
        console.log('Reason: user exists?', !!user, '| role value:', userRole);
        // Si pas étudiant, charger toutes les séances
        this.loadSeances();
      }
    });
  }

  loadSeances(): void {
    this.loading = true;
    this.error = undefined;

    // If student, load only their group's seances
    if (this.currentUser && this.groupeId) {
      console.log(`📡 Fetching seances for group ID: ${this.groupeId}`);
      this.seanceService.findByGroupId(this.groupeId).subscribe({
        next: (data: SeanceCours[]) => {
          console.log('✅ Received seances from backend:', data);
          console.log('📊 Number of seances:', data.length);
          data.forEach(s => console.log(`  - Seance ${s.id}: groupe ${(s as any).groupe?.id} - ${(s as any).cours?.titre}`));
          this.updateCalendarEvents(data);
        },
        error: (err) => {
          console.error('Erreur chargement des séances', err);
          this.error = "Impossible de charger les séances de votre groupe.";
          this.loading = false;
        }
      });
    } else {
      console.log('📡 Fetching ALL seances (non-student or no group)');
      // Load all seances for non-students
      this.seanceService.findAll().subscribe({
        next: (data: SeanceCours[]) => {
          console.log('✅ Received all seances:', data.length);
          this.updateCalendarEvents(data);
        },
        error: (err) => {
          console.error('Erreur chargement des séances', err);
          this.error = "Impossible de charger les séances.";
          this.loading = false;
        }
      });
    }
  }

  private updateCalendarEvents(seances: SeanceCours[]): void {
    const events = seances.map((s) => ({
      title: this.formatTitle(s),
      start: this.buildStart(s),
      end: this.buildEnd(s),
      extendedProps: {
        lieu: s.lieu || (s as any).salle,
        cours: s.cours,
        heureDebut: s.heureDebut || this.parseHeureRange((s as any).heure).start,
        heureFin: s.heureFin || this.parseHeureRange((s as any).heure).end,
        bruteHeure: (s as any).heure
      }
    }));

    // create new options object so FullCalendar detects changes
    this.calendarOptions = {
      ...this.calendarOptions,
      events
    };
    this.loading = false;
  }

  formatTitle(s: SeanceCours): string {
    const cours = s.cours?.titre || s.cours?.nom || 'Cours';
    const lieu = (s.lieu || (s as any).salle) ? ` @ ${s.lieu || (s as any).salle}` : '';
    return `${cours}${lieu}`;
  }

  private buildStart(s: SeanceCours): string | undefined {
    const date = s.dateSeance || (s as any).date;
    const heure = s.heureDebut || this.parseHeureRange((s as any).heure).start;
    return this.combineDateTime(date, heure);
  }

  private buildEnd(s: SeanceCours): string | undefined {
    const date = s.dateSeance || (s as any).date;
    const heure = s.heureFin || this.parseHeureRange((s as any).heure).end;
    const start = this.buildStart(s);
    return this.combineDateTime(date, heure) || (start ? this.addDuration(start, 1) : undefined);
  }

  private parseHeureRange(heure?: string): { start?: string; end?: string } {
    if (!heure) return {};
    const parts = heure.split('-').map((p) => p.trim());
    return {
      start: parts[0],
      end: parts[1]
    };
  }

  combineDateTime(date?: Date | string, time?: string): string | undefined {
    if (!date) return undefined;
    const d = new Date(date);
    if (time) {
      const [h, m] = time.split(':');
      d.setHours(Number(h || 0), Number(m || 0), 0, 0);
    } else {
      // fallback: midnight if no time provided
      d.setHours(0, 0, 0, 0);
    }
    return d.toISOString();
  }

  private addDuration(startIso: string, hours: number): string {
    const d = new Date(startIso);
    d.setHours(d.getHours() + hours);
    return d.toISOString();
  }

  handleEventClick(info: any) {
    const props = info.event.extendedProps;
    const cours = props.cours?.titre || props.cours?.nom || 'Cours';
    alert(`📚 ${cours}\n🕒 ${props.heureDebut || ''} - ${props.heureFin || ''}\n📍 ${props.lieu || 'Lieu non précisé'}`);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { StateEntidad } from '../interfaces/state-entidad';
import { Entidad } from '../interfaces/entidad';
import { environment } from '../../../environments/environment';
import { MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root'
})
export class EntidadesService {
  private http = inject(HttpClient);
  private messageService = inject(MessageService);
  private url = environment.apiUrl;

  #state = signal<StateEntidad>({
    loading: true,
    entidades: []
  });

  entidades = computed(() => this.#state().entidades);
  loading   = computed(() => this.#state().loading);

  constructor() {
    this.refresh();
  }

  refresh(): void {
    this.#state.update(s => ({ ...s, loading: true }));
    this.http.get<Entidad[]>(`${this.url}entidades`).subscribe({
      next: (res) => {
        this.#state.set({ loading: false, entidades: res });
      },
      error: (err) => {
        console.error('Error al cargar entidades:', err);
        this.#state.update(s => ({ ...s, loading: false }));
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las entidades' });
      }
    });
  }

  create(entidad: Omit<Entidad, 'id' | 'created_at' | 'updated_at'>): void {
    this.http.post<Entidad>(`${this.url}entidades`, entidad).subscribe({
      next: () => {
        this.refresh();
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Entidad creada correctamente' });
      },
      error: (err) => {
        console.error('Error al crear entidad:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear la entidad' });
      }
    });
  }

  update(entidad: Entidad): void {
    this.http.put<Entidad>(`${this.url}entidades/${entidad.id}`, entidad).subscribe({
      next: () => {
        this.refresh();
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Entidad actualizada correctamente' });
      },
      error: (err) => {
        console.error('Error al actualizar entidad:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la entidad' });
      }
    });
  }

  delete(entidad: Entidad): void {
    this.http.delete(`${this.url}entidades/${entidad.id}`).subscribe({
      next: () => {
        this.refresh();
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Entidad eliminada correctamente' });
      },
      error: (err) => {
        console.error('Error al eliminar entidad:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar la entidad' });
      }
    });
  }

  deleteMultiple(entidades: Entidad[]): void {
    const requests = entidades.map(e =>
      this.http.delete(`${this.url}entidades/${e.id}`)
    );
    let completed = 0;
    requests.forEach(req => {
      req.subscribe({
        next: () => {
          completed++;
          if (completed === requests.length) {
            this.refresh();
            this.messageService.add({ severity: 'success', summary: 'Éxito', detail: `${completed} entidades eliminadas` });
          }
        },
        error: (err) => {
          console.error('Error al eliminar:', err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al eliminar una entidad' });
        }
      });
    });
  }
}
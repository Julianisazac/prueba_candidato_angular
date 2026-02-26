import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { StateContacto } from '../interfaces/state-contacto';
import { Contacto } from '../interfaces/contacto';
import { environment } from '../../../environments/environment';
import { MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root'
})
export class ContactosService {
  private http = inject(HttpClient);
  private messageService = inject(MessageService);
  private url = environment.apiUrl;

  #state = signal<StateContacto>({
    loading: true,
    contactos: []
  });

  contactos = computed(() => this.#state().contactos);
  loading   = computed(() => this.#state().loading);

  constructor() {
    this.refresh();
  }

  refresh(): void {
    this.#state.update(s => ({ ...s, loading: true }));
    this.http.get<Contacto[]>(`${this.url}contactos`).subscribe({
      next: (res) => {
        this.#state.set({ loading: false, contactos: res });
      },
      error: (err) => {
        console.error('Error al cargar contactos:', err);
        this.#state.update(s => ({ ...s, loading: false }));
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los contactos'
        });
      }
    });
  }

  create(contacto: Omit<Contacto, 'id' | 'created_at' | 'updated_at'>): Observable<boolean> {
    return this.http.post<Contacto>(`${this.url}contactos`, contacto).pipe(
      map(() => {
        this.refresh();
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Contacto creado correctamente'
        });
        return true;
      }),
      catchError((err) => {
        if (err.status === 422 && err.error?.errors) {
          const errors = err.error.errors;
          if (errors.identificacion) {
            this.messageService.add({
              severity: 'error',
              summary: 'Identificación duplicada',
              detail: 'Ya existe un contacto con esa identificación. Por favor ingrese una diferente.',
              life: 5000
            });
          } else {
            const firstError = Object.values(errors)[0] as string[];
            this.messageService.add({
              severity: 'error',
              summary: 'Error de validación',
              detail: firstError[0],
              life: 5000
            });
          }
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo crear el contacto'
          });
        }
        return of(false);
      })
    );
  }

  update(contacto: Contacto): Observable<boolean> {
    return this.http.put<Contacto>(`${this.url}contactos/${contacto.id}`, contacto).pipe(
      map(() => {
        this.refresh();
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Contacto actualizado correctamente'
        });
        return true;
      }),
      catchError((err) => {
        if (err.status === 422 && err.error?.errors) {
          const errors = err.error.errors;
          if (errors.identificacion) {
            this.messageService.add({
              severity: 'error',
              summary: 'Identificación duplicada',
              detail: 'Ya existe un contacto con esa identificación. Por favor ingrese una diferente.',
              life: 5000
            });
          } else {
            const firstError = Object.values(errors)[0] as string[];
            this.messageService.add({
              severity: 'error',
              summary: 'Error de validación',
              detail: firstError[0],
              life: 5000
            });
          }
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo actualizar el contacto'
          });
        }
        return of(false);
      })
    );
  }

  delete(contacto: Contacto): void {
    this.http.delete(`${this.url}contactos/${contacto.id}`).subscribe({
      next: () => {
        this.refresh();
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Contacto eliminado correctamente'
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar el contacto'
        });
      }
    });
  }

  deleteMultiple(contactos: Contacto[]): void {
    const requests = contactos.map(c =>
      this.http.delete(`${this.url}contactos/${c.id}`)
    );
    let completed = 0;
    requests.forEach(req => {
      req.subscribe({
        next: () => {
          completed++;
          if (completed === requests.length) {
            this.refresh();
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: `${completed} contactos eliminados`
            });
          }
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al eliminar un contacto'
          });
        }
      });
    });
  }
}
import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formatea cadenas ISO o fechas YYYY-MM-DD a formato amigable DD/MM/YYYY
 */
@Pipe({
  name: 'fecha',
  standalone: true
})
export class FechaPipe implements PipeTransform {
  transform(valor: string | Date | null | undefined, formato: 'corta' | 'larga' = 'corta'): string {
    if (!valor) {
      return '-';
    }

    const fecha = typeof valor === 'string' ? new Date(valor) : valor;

    if (isNaN(fecha.getTime())) {
      return '-';
    }

    if (formato === 'larga') {
      return new Intl.DateTimeFormat('es-PE', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      }).format(fecha);
    }

    return new Intl.DateTimeFormat('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(fecha);
  }
}

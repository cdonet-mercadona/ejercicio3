import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { delay, of } from 'rxjs';

import { MTranslatePipe } from '@mercadona/core/translate';

import { CustomInfiniteScrollDirective } from '@/directives/custom-infinite-scroll/custom-infinite-scroll.directive';

interface Item {
  id: number;
  title: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CustomInfiniteScrollDirective, MTranslatePipe]
})
export class AppComponent {
  scrollDir = viewChild.required<CustomInfiniteScrollDirective>('scrollDir');
  totalItems = signal<number>(50);
  items = signal<Item[]>([]);
  loading = signal<boolean>(false);
  error = signal<boolean>(false);

  constructor() {
    this.loadPage(1);
  }

  loadPage(pageNumber: number) {
    // Carga el loading y busca nuevos items
    this.loading.set(true);
    this.getNewItems(pageNumber).subscribe({
      next: (res) => {
        this.items.update((prev) => [...prev, ...res]);
      },
      error: (_) => {
        this.error.set(true);
      },
      complete: () => {
        this.loading.set(false);
      }
    });
  }

  // Simula una llamada al back con un delay
  getNewItems(_pageNumber: number) {
    const nextBatch = Array.from({ length: 15 }).map((_, i) => ({
      id: i + this.items().length,
      title: `Item ${i + this.items().length}`
    }));
    return of(nextBatch).pipe(delay(1000));
  }
}

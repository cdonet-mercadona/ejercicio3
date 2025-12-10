import { computed, Directive, ElementRef, HostListener, inject, input } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { filter, Subject } from 'rxjs';

const SCROLL_EVENT = 'scroll';
const SCROLL_EVENT_ARGS = ['$event.target.scrollTop', '$event.target.scrollHeight', '$event.target.offsetHeight'];
/**
 * CustomInfiniteScrollDirective
 */
@Directive({
  selector: '[app-custom-infinite-scroll]',
  exportAs: 'appCustomInfiniteScroll',
  standalone: true
})
export class CustomInfiniteScrollDirective {
  private host = inject(ElementRef<HTMLElement>);

  // INPUTS
  cardHeight = input.required<number>();
  itemsPerPage = input.required<number>();
  currentItems = input.required<number>();
  maxItems = input.required<number>();
  isLoading = input.required<boolean>();
  hasError = input.required<boolean>();
  debounceTime = input<number>(5);
  thresholdNumberItems = input.required<number>();

  // COMPUTED
  threshold = computed(() => {
    const cardHeight = this.cardHeight();
    const numberItems = this.thresholdNumberItems();
    return cardHeight * numberItems;
  });

  currentPage = 0;
  // Para controlar si se ha pedido ya la nueva pagina
  newPageWasRequested = false;

  // Bloquear el output si se cumple alguna condición
  private readonly newPageSubject = new Subject<number>();
  private readonly newPage$ = this.newPageSubject
    .asObservable()
    .pipe(filter(() => !this.isLoading() && !this.hasError() && this.currentItems() < this.maxItems()));
  newPageNeeded = outputFromObservable(this.newPage$);

  // Expone la cantidad de skeletons que mostrar
  skeletonCount = computed(() => {
    const cardHeight = this.cardHeight();
    const viewportHeight = this.host.nativeElement.offsetHeight;
    return Number(viewportHeight) / cardHeight;
  });

  @HostListener(SCROLL_EVENT, SCROLL_EVENT_ARGS)
  public onScroll(scrollTop: number, scrollHeight: number, offsetHeight: number): void {
    if (this.isLoading()) {
      return;
    }

    const scrollPos = offsetHeight + scrollTop;
    if (scrollPos + this.threshold() >= scrollHeight) {
      // Si se ha alcanzado el threshold, pedir nueva pagina
      if (!this.newPageWasRequested) {
        this.newPageWasRequested = true;
        this.currentPage++;
        this.newPageSubject.next(this.currentPage);
      }
    } else {
      if (this.newPageWasRequested) {
        this.newPageWasRequested = false;
      }
    }
  }
}

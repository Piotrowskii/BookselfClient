import { computed, effect, inject, Injectable, resource, Signal, signal } from '@angular/core';
import { BookshelfRepository } from '../../database/repositories/bookshelf-repository';
import { ShelfBook } from '../../database/entities/shelf-book.entity';
import * as THREE from 'three';
import { SelectedObject } from '../../types/library/selected-object';
import { SelectionType } from '../../enums/library/selection-type';
import { LibraryMode } from '../../enums/library/library-mode';

@Injectable({
  providedIn: 'root',
})
export class LibraryService {
  private bookshelfRepository = inject(BookshelfRepository);

  public libraryMode = signal(LibraryMode.View);
  public aviableBookshelves = resource({
    loader: ({params}) => this.bookshelfRepository.getAllIdsAndNames()
  });

  public selectedBookshelfId = signal<BookshelfIdAndName | undefined>(undefined);
  public selectedBookshelf = resource({
    params: () => {
      const id  =this.selectedBookshelfId()?.id;
      return id !== undefined ? {id: id} : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.id)
  });
  public selectedBook = signal<ShelfBook | undefined>(undefined);
  public selectedObject = signal<SelectedObject | undefined>(undefined);
  public selectedObjectPosition: Signal<THREE.Vector3 | undefined> = computed(() => {
    const selected = this.selectedObject();
    if(selected === undefined || !selected.object.parent) return undefined;
    const pos = new THREE.Vector3(0,0,0);
    selected.object.getWorldPosition(pos);
    return pos;
  });
  public disableBookSelection = signal(false);

  public cameraPosition = signal(new THREE.Vector3(0,0,0));
  public cameraLookAt = signal(new THREE.Vector3(0,0,0));
  public cameraSpeed = computed(() => {
    const selected = this.selectedObject();
    if (selected === undefined) return 0.25;
    switch (selected.type){
      case SelectionType.Book:
        return 0.1;
    }
  });

  constructor(){
    effect(() => {
      const bookshelves = this.aviableBookshelves.value();

      if(bookshelves === undefined || bookshelves.length === 0){
        return;
      }

      if(this.selectedBookshelfId() === undefined){
        this.selectedBookshelfId.set(bookshelves[0]);
      }
    })
  }

  unselectObject(){
    const selected = this.selectedObject();
    if (selected === undefined) return;

    this.selectedObject.set(undefined);

    switch(selected.type) {
      case SelectionType.Book:
        this.selectedBook.set(undefined);
        break;
    }
  }
}

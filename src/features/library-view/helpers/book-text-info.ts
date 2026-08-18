import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, input } from '@angular/core';
import { NgtsText, NgtsTextOptions } from 'angular-three-soba/abstractions';
import { Environment } from "../../../environments/environment.development";
import { ShelfBook } from '../../../database/entities/shelf-book.entity';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'library-book-text-info-helper',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgtsText, DatePipe],
  template: `
    <ngts-text [text]="shelfBook().memberBook.bookTitle" [options]="{position: [position().x - 0.1, position().y, position().z], fontSize: 0.12, rotation: [0,0,PI/2]}"/>
    <ngts-text [text]="shelfBook().order.toString()" [options]="{position: [position().x, position().y + 1, position().z], fontSize: 0.4}"/>
    <ngts-text [text]="(shelfBook().updatedAt.toISOString() | date:'fullTime')!" [options]="{position: [position().x + 0.1, position().y, position().z], fontSize: 0.15, rotation: [0,0,PI/2]}"/>
  `
})
export class BookTextInfo {
  public position = input.required<Position3D>();
  public shelfBook = input.required<ShelfBook>();

  protected PI = Math.PI;
}
export enum MemberBookStatus {
  Unread = 0,
  Read = 1,
  Abandoned = 2,
  Reading = 3,
  Removed = 4
}

export function getMemberBookStatusColor(status: MemberBookStatus): string {
  switch (status) {
    case MemberBookStatus.Unread:
      return 'status-unread';
    case MemberBookStatus.Reading:
      return 'status-reading';
    case MemberBookStatus.Read:
      return 'status-read';
    case MemberBookStatus.Abandoned:
      return 'status-abandoned';
    case MemberBookStatus.Removed:
      return 'status-removed';
    default:
      return 'medium';
  }
}

//import { book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, } from 'ionicons/icons';
//addIcons({ book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle});
export function getMemberBookStatusIcon(status: MemberBookStatus): string {
  switch (status) {
    case MemberBookStatus.Unread:
      return 'book-outline';
    case MemberBookStatus.Reading:
      return 'book';
    case MemberBookStatus.Read:
      return 'checkmark-circle';
    case MemberBookStatus.Abandoned:
      return 'remove-circle';
    case MemberBookStatus.Removed:
      return 'trash';
    default:
      return 'help-circle';
  }
}

export function getMemberBookStatusLabel(status: MemberBookStatus): string {
  switch (status) {
    case MemberBookStatus.Unread:
      return 'Nieprzeczytana';
    case MemberBookStatus.Read:
      return 'Przeczytana';
    case MemberBookStatus.Reading:
      return 'Czytana';
    case MemberBookStatus.Abandoned:
      return 'Porzucona';
    case MemberBookStatus.Removed:
      return 'Usunięta';
    default:
      return 'Nieznany';
  }
}
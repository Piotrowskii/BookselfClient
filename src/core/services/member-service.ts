import { Injectable } from '@angular/core';
import { MemberProfileDto } from '../interfaces/api/member-dto';

@Injectable({
  providedIn: 'root',
})
export class MemberService {
  public async getMemberProfileMock(userId: string): Promise<MemberProfileDto> {
    const defaultAvatar = 'https://ionicframework.com/docs/img/demos/avatar.svg';

    return {
      memberId: userId,
      displayName: 'Anna',
      description:
        'Wielka fanka literatury science-fiction, fantasy oraz klasycznych antyutopii. Uwielbiam zatracać się w światach wykreowanych przez Lema, Tolkiena i Herberta.',
      country: 'PL',
      imageUrl: defaultAvatar,
      isOnline: true,

      totalBooksCount: 142,
      readBooksCount: 89,
      topAuthors: ['Stanisław Lem', 'Frank Herbert', 'J.R.R. Tolkien'],

      currentlyReading: [
        {
          isbn: '9788371802844',
          title: 'Fundacja',
          authors: ['Isaac Asimov'],
          coverUrl: 'https://picsum.photos/seed/fundacja/100/150',
          publisher: 'Rebis',
          yearPublished: 1951,
          language: 'PL',
        },
      ],
      superFavourites: [
        {
          isbn: '9788373017238',
          title: 'Diuna',
          authors: ['Frank Herbert'],
          coverUrl: 'https://picsum.photos/seed/diuna/100/150',
          description: 'Najsłynniejsza powieść science fiction.',
          yearPublished: 1965,
        },
      ],
      recentlyFavourited: [
        {
          isbn: '9788308043297',
          title: 'Solaris',
          authors: ['Stanisław Lem'],
          coverUrl: 'https://picsum.photos/seed/solaris/100/150',
        },
        {
          isbn: '9788375900851',
          title: 'Wiedźmin',
          authors: ['Andrzej Sapkowski'],
          coverUrl: 'https://picsum.photos/seed/wiedzmin/100/150',
        },
      ],
      recentlyRead: [
        {
          isbn: '9788381165181',
          title: 'Hobbit',
          authors: ['J.R.R. Tolkien'],
          coverUrl: 'https://picsum.photos/seed/hobbit/100/150',
        },
      ],
      recentlyAddedBooks: [
        {
          isbn: '9788328704252',
          title: '1984',
          authors: ['George Orwell'],
          coverUrl: 'https://picsum.photos/seed/1984/100/150',
        },
        {
          isbn: '9788377583649',
          title: 'Nowy wspaniały świat',
          authors: ['Aldous Huxley'],
          coverUrl: 'https://picsum.photos/seed/brave/100/150',
        },
      ],
    };
  }
}

import { inject, resource, Service } from '@angular/core';
import { MemberBookRepository } from '../../database/repositories/member-book-repository';

@Service()
export class BooksService {
  private memberBookRepo = inject(MemberBookRepository);

  public allMemberBooks = resource({
    loader: () => this.memberBookRepo.getAll(),
  });
}

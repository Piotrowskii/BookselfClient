import { Routes } from '@angular/router';
import { NavigationTabs } from '../layout/navigation-tabs/navigation-tabs';
import { provideNgtRenderer } from 'angular-three/dom';
import { BooksPage } from '../pages/books-page/books-page';
import { LibraryPage } from '../pages/library-page/library-page';
import { ProfilePage } from '../pages/profile-page/profile-page';
import { TestingPage } from '../pages/testing-page/testing-page';
import { AuthScreen } from '../features/auth/auth-screen';


export const routes: Routes = [
  
  { path: 'auth', component: AuthScreen },
  { path: '', redirectTo: 'home/book-list', pathMatch: 'full' },
  { path: 'home', component: NavigationTabs, children: [
    { path: '', redirectTo: 'book-list', pathMatch: 'full' },
    { path: 'book-list', component: BooksPage },
    { path: 'library',  
      loadComponent: () => import('../pages/library-page/library-page').then(m => m.LibraryPage).catch(err => { alert('Routing Error: ' + err.message);  throw err;}) ,
       providers: [provideNgtRenderer()] 
    },
    { path: 'profile', component: ProfilePage },
    { path: 'testing', component: TestingPage }
  ]}
];

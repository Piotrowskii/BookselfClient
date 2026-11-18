import { Routes } from '@angular/router';
import { NavigationTabs } from '../layout/navigation-tabs/navigation-tabs';
import { provideNgtRenderer } from 'angular-three/dom';
import { BooksPage } from '../pages/books-page/books-page';
import { LibraryPage } from '../pages/library-page/library-page';
import { ProfilePage } from '../pages/profile-page/profile-page';
import { TestingPage } from '../pages/testing-page/testing-page';
import { FriendsPage } from '../pages/friends-page/friends-page';
import { AuthScreen } from '../features/auth/auth-screen';
import { ProfileSettingsPage } from '../pages/profile-settings-page/profile-settings-page';

// Order of profile/settings and profile/:id matters cause if :id is first the 'settings' gets interpreted as id
export const routes: Routes = [
  { path: 'auth', component: AuthScreen },
  { path: '', redirectTo: 'home/book-list', pathMatch: 'full' },
  { path: 'home', component: NavigationTabs, children: [
    { path: '', redirectTo: 'book-list', pathMatch: 'full' },
    { path: 'book-list', component: BooksPage },
    { path: 'library', component: LibraryPage, providers: [provideNgtRenderer()] },
    { path: 'friends', component: FriendsPage },
    { path: 'profile', component: ProfilePage },
    { path: 'profile/settings', component: ProfileSettingsPage },
    { path: 'profile/:id', component: ProfilePage },
    { path: 'testing', component: TestingPage }
  ]}
];
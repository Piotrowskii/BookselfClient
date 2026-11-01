export enum AchievementType{
  // Books read
    Read1 = 1,
    Read10 = 2,
    Read50 = 3,
    Read100 = 4,
    Read200 = 5,
    Read300 = 6,
    Read500 = 7,
    Read1000 = 8,
    
    // Account age
    Account1Year = 100,
    Account2Years = 101,
    Account3Years = 102,
    Account4Years = 103,
    Account5Years = 104,
    
    // Favourite books (Favourite + SuperFavourite)
    Favourites1 = 200,
    Favourites10 = 201,
    Favourites25 = 202,
    Favourites50 = 203,
    
    // Abandoned books
    Abandoned1 = 300,
    Abandoned5 = 301,
    Abandoned10 = 302,
    Abandoned25 = 303,
    
    // Collection size (regardless of status)
    Collection10 = 400,
    Collection50 = 401,
    Collection100 = 402,
    Collection250 = 403,
    Collection500 = 404,
    Collection1000 = 405,
    
    // Friends
    Friends1 = 500,
    Friends5 = 501,
    Friends10 = 502,
    Friends25 = 503,
    
    // Profile (Add profile picture, description and country)
    ProfileCompleted = 600,
    
    // Different authors in collection
    Authors10 = 700,
    Authors25 = 701,
    Authors50 = 702,
    Authors100 = 703,
    
    // Read books by the same author
    SameAuthor3 = 800,
    SameAuthor5 = 801,
    SameAuthor10 = 802,
    SameAuthor20 = 803,
    
    // 20+ books in collection and none unread
    NoUnreadBooks = 900,
}

export function getAchievementName(type: AchievementType): string {
  const names: Record<AchievementType, string> = {
    // Books read
    [AchievementType.Read1]: 'Przeczytana pierwsza książka',
    [AchievementType.Read10]: 'Przeczytano 10 książek',
    [AchievementType.Read50]: 'Przeczytano 50 książek',
    [AchievementType.Read100]: 'Przeczytano 100 książek',
    [AchievementType.Read200]: 'Przeczytano 200 książek',
    [AchievementType.Read300]: 'Przeczytano 300 książek',
    [AchievementType.Read500]: 'Przeczytano 500 książek',
    [AchievementType.Read1000]: 'Przeczytano 1000 książek',

    // Account age
    [AchievementType.Account1Year]: 'Rok wspólnego czytania',
    [AchievementType.Account2Years]: 'Dwa lata wspólnego czytania',
    [AchievementType.Account3Years]: 'Trzy lata wspólnego czytania',
    [AchievementType.Account4Years]: 'Cztery lata wspólnego czytania',
    [AchievementType.Account5Years]: 'Pięć lat wspólnego czytania',

    // Favourites
    [AchievementType.Favourites1]: 'Pierwsza ulubiona książka',
    [AchievementType.Favourites10]: '10 ulubionych książek',
    [AchievementType.Favourites25]: '25 ulubionych książek',
    [AchievementType.Favourites50]: '50 ulubionych książek',

    // Abandoned
    [AchievementType.Abandoned1]: 'Pierwsza porzucona książka',
    [AchievementType.Abandoned5]: '5 porzuconych książek',
    [AchievementType.Abandoned10]: '10 porzuconych książek',
    [AchievementType.Abandoned25]: '25 porzuconych książek',

    // Collection
    [AchievementType.Collection10]: 'Kolekcja 10 książek',
    [AchievementType.Collection50]: 'Kolekcja 50 książek',
    [AchievementType.Collection100]: 'Kolekcja 100 książek',
    [AchievementType.Collection250]: 'Kolekcja 250 książek',
    [AchievementType.Collection500]: 'Kolekcja 500 książek',
    [AchievementType.Collection1000]: 'Kolekcja 1000 książek',

    // Friends
    [AchievementType.Friends1]: 'Pierwszy czytelniczy znajomy',
    [AchievementType.Friends5]: '5 czytelniczych znajomych',
    [AchievementType.Friends10]: '10 czytelniczych znajomych',
    [AchievementType.Friends25]: '25 czytelniczych znajomych',

    // Profile
    [AchievementType.ProfileCompleted]: 'Kompletny profil czytelnika',

    // Different authors
    [AchievementType.Authors10]: '10 poznanych autorów',
    [AchievementType.Authors25]: '25 poznanych autorów',
    [AchievementType.Authors50]: '50 poznanych autorów',
    [AchievementType.Authors100]: '100 poznanych autorów',

    // Same author
    [AchievementType.SameAuthor3]: '3 książki jednego autora',
    [AchievementType.SameAuthor5]: '5 książek jednego autora',
    [AchievementType.SameAuthor10]: '10 książek jednego autora',
    [AchievementType.SameAuthor20]: '20 książek jednego autora',

    // No unread books
    [AchievementType.NoUnreadBooks]: 'Wszystkie książki przeczytane',
  };

  return names[type] ?? 'Osiągnięcie czytelnicze';
}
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
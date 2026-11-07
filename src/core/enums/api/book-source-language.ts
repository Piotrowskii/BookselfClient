export enum BookSourceLanguage{
  Polish = 0,
  English = 1
}

export function getBookSourceFromLanguageTag(tag: string): BookSourceLanguage{
  const lowerCaseTag = tag.toLowerCase();

  if(lowerCaseTag.includes('pl')) return BookSourceLanguage.Polish;
  else return BookSourceLanguage.English;
}
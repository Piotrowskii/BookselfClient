import { HelpNoteTextType } from "../../enums/library/help-note-text-type"

export type HelpNoteText = {
  text: string,
  types: HelpNoteTextType[]
}
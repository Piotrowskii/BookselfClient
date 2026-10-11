import { InputCustomEvent } from "@ionic/angular";
import { MaskitoOptions, MaskitoElementPredicate, maskitoTransform } from '@maskito/core';
import { MaskitoDirective } from '@maskito/angular';

export class IonInputHelpers{
  static readonly noLeadingSpaceMask: MaskitoOptions = {
    mask: /^.*$/, 
    preprocessors: [
      ({ elementState, data }) => {
        const [from] = elementState.selection;

        return {
          elementState,
          data: from === 0 ? data.trimStart() : data,
        };
      },
    ],
  };

  static readonly maskPredicate = async (el: HTMLElement) => (el as HTMLIonInputElement).getInputElement();
}
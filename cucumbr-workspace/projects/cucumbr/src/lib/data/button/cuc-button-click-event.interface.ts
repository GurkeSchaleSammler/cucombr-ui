import { CucButtonMood } from './cuc-button-mood.type';

export interface CucButtonClickEvent {
  originalEvent: MouseEvent;
  mood: CucButtonMood;
}

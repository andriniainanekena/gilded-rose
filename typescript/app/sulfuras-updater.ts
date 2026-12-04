import type { Item } from './gilded-rose';
import type { ItemUpdater } from './item-updater';

export class SulfurasUpdater implements ItemUpdater {
  update(_item: Item): void {
    // Legendary items never change.
  }
}

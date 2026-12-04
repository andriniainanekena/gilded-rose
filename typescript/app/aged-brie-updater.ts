import { BaseItemUpdater } from './base-item-updater';
import type { Item } from './gilded-rose';

export class AgedBrieUpdater extends BaseItemUpdater {
  protected updateQualityForTheDay(item: Item): void {
    this.increaseQuality(item);
  }

  protected updateQualityOnceExpired(item: Item): void {
    this.increaseQuality(item);
  }
}

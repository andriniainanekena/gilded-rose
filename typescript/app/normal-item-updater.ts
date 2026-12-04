import { BaseItemUpdater } from './base-item-updater';
import type { Item } from './gilded-rose';

export class NormalItemUpdater extends BaseItemUpdater {
  protected updateQualityForTheDay(item: Item): void {
    this.decreaseQuality(item);
  }

  protected updateQualityOnceExpired(item: Item): void {
    this.decreaseQuality(item);
  }
}

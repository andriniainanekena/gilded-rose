import type { Item } from './gilded-rose';
import type { ItemUpdater } from './item-updater';

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

export abstract class BaseItemUpdater implements ItemUpdater {
  update(item: Item): void {
    this.updateQualityForTheDay(item);
    item.sellIn -= 1;

    if (item.sellIn < 0) {
      this.updateQualityOnceExpired(item);
    }
  }

  protected abstract updateQualityForTheDay(item: Item): void;

  protected abstract updateQualityOnceExpired(item: Item): void;

  protected increaseQuality(item: Item): void {
    if (item.quality < MAX_QUALITY) {
      item.quality += 1;
    }
  }

  protected decreaseQuality(item: Item, amount: number): void {
    if (item.quality > MIN_QUALITY) {
      item.quality = Math.max(MIN_QUALITY, item.quality - amount);
    }
  }

  protected resetQuality(item: Item): void {
    item.quality = MIN_QUALITY;
  }
}

import { AgedBrieUpdater } from './aged-brie-updater';
import { BackstagePassUpdater } from './backstage-pass-updater';
import { DegradingItemUpdater } from './degrading-item-updater';
import type { Item } from './gilded-rose';
import type { ItemUpdater } from './item-updater';
import { SulfurasUpdater } from './sulfuras-updater';

const AGED_BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';

const CONJURED_PREFIX = 'Conjured';

export class ItemUpdaterFactory {
  private readonly defaultUpdater = new DegradingItemUpdater(1);
  private readonly conjuredUpdater = new DegradingItemUpdater(2);
  private readonly updatersByName = new Map<string, ItemUpdater>([
    [AGED_BRIE, new AgedBrieUpdater()],
    [SULFURAS, new SulfurasUpdater()],
    [BACKSTAGE_PASSES, new BackstagePassUpdater()],
  ]);

  updaterFor(item: Item): ItemUpdater {
    if (item == null) {
      throw new TypeError('item must not be null');
    }
    if (item.name == null) {
      throw new TypeError('item name must not be null');
    }

    const updater = this.updatersByName.get(item.name);
    if (updater !== undefined) {
      return updater;
    }

    return item.name.startsWith(CONJURED_PREFIX)
      ? this.conjuredUpdater
      : this.defaultUpdater;
  }
}

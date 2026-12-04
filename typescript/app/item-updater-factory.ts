import { AgedBrieUpdater } from './aged-brie-updater';
import { BackstagePassUpdater } from './backstage-pass-updater';
import type { Item } from './gilded-rose';
import type { ItemUpdater } from './item-updater';
import { NormalItemUpdater } from './normal-item-updater';
import { SulfurasUpdater } from './sulfuras-updater';

const AGED_BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';

export class ItemUpdaterFactory {
  private readonly defaultUpdater = new NormalItemUpdater();
  private readonly updatersByName = new Map<string, ItemUpdater>([
    [AGED_BRIE, new AgedBrieUpdater()],
    [SULFURAS, new SulfurasUpdater()],
    [BACKSTAGE_PASSES, new BackstagePassUpdater()],
  ]);

  updaterFor(item: Item): ItemUpdater {
    return this.updatersByName.get(item.name) ?? this.defaultUpdater;
  }
}

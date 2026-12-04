export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

const AGED_BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;
const BACKSTAGE_DOUBLE_INCREASE_THRESHOLD = 11;
const BACKSTAGE_TRIPLE_INCREASE_THRESHOLD = 6;

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }


  updateQuality(): Item[] {
    for (const item of this.items) {
      if (!this.isAgedBrie(item) && !this.isBackstagePasses(item)) {
        if (!this.isSulfuras(item)) {
          this.decreaseQuality(item);
        }
      } else {
        this.increaseQuality(item);

        if (this.isBackstagePasses(item)) {
          if (item.sellIn < BACKSTAGE_DOUBLE_INCREASE_THRESHOLD) {
            this.increaseQuality(item);
          }
          if (item.sellIn < BACKSTAGE_TRIPLE_INCREASE_THRESHOLD) {
            this.increaseQuality(item);
          }
        }
      }

      if (!this.isSulfuras(item)) {
        item.sellIn -= 1;
      }

      if (this.isExpired(item)) {
        if (!this.isAgedBrie(item)) {
          if (!this.isBackstagePasses(item)) {
            if (!this.isSulfuras(item)) {
              this.decreaseQuality(item);
            }
          } else {
            item.quality = MIN_QUALITY;
          }
        } else {
          this.increaseQuality(item);
        }
      }
    }
    return this.items;
  }

  private isAgedBrie(item: Item): boolean {
    return item.name === AGED_BRIE;
  }

  private isSulfuras(item: Item): boolean {
    return item.name === SULFURAS;
  }

  private isBackstagePasses(item: Item): boolean {
    return item.name === BACKSTAGE_PASSES;
  }

  private isExpired(item: Item): boolean {
    return item.sellIn < 0;
  }

  private increaseQuality(item: Item): void {
    if (item.quality < MAX_QUALITY) {
      item.quality += 1;
    }
  }

  private decreaseQuality(item: Item): void {
    if (item.quality > MIN_QUALITY) {
      item.quality -= 1;
    }
  }
}

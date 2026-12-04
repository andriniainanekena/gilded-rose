import { GildedRose, Item } from '@/gilded-rose';

const NORMAL = '+5 Dexterity Vest';
const CONJURED = 'Conjured Mana Cake';
const AGED_BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE = 'Backstage passes to a TAFKAL80ETC concert';

function updateOnce(name: string, sellIn: number, quality: number): Item {
  const item = new Item(name, sellIn, quality);
  new GildedRose([item]).updateQuality();
  return item;
}

function expectState(item: Item, sellIn: number, quality: number): void {
  expect(item.sellIn).toBe(sellIn);
  expect(item.quality).toBe(quality);
}

describe('GildedRose', () => {
  describe('Normal items', () => {
    it('lose one quality before expiration', () => {
      expectState(updateOnce(NORMAL, 10, 20), 9, 19);
    });

    it('lose two quality on expiration', () => {
      expectState(updateOnce(NORMAL, 0, 20), -1, 18);
    });

    it('keep degrading twice as fast after expiration', () => {
      expectState(updateOnce(NORMAL, -5, 20), -6, 18);
    });

    it('never lose quality below zero', () => {
      expectState(updateOnce(NORMAL, 5, 0), 4, 0);
    });

    it('respect the minimum quality after expiration', () => {
      expectState(updateOnce(NORMAL, 0, 1), -1, 0);
      expectState(updateOnce(NORMAL, -1, 0), -2, 0);
    });
  });

  describe('Aged Brie', () => {
    it('gains one quality before expiration', () => {
      expectState(updateOnce(AGED_BRIE, 5, 10), 4, 11);
    });

    it('gains two quality on expiration', () => {
      expectState(updateOnce(AGED_BRIE, 0, 10), -1, 12);
    });

    it('does not exceed maximum quality', () => {
      expectState(updateOnce(AGED_BRIE, 5, 50), 4, 50);
    });

    it('respects maximum quality after expiration', () => {
      expectState(updateOnce(AGED_BRIE, 0, 49), -1, 50);
      expectState(updateOnce(AGED_BRIE, -1, 50), -2, 50);
    });
  });

  describe('Sulfuras', () => {
    it('does not change', () => {
      expectState(updateOnce(SULFURAS, 0, 80), 0, 80);
    });

    it('does not change with a negative sell-in date', () => {
      expectState(updateOnce(SULFURAS, -1, 80), -1, 80);
    });
  });

  describe('Backstage passes', () => {
    it('gain one quality with more than ten days left', () => {
      expectState(updateOnce(BACKSTAGE, 15, 20), 14, 21);
      expectState(updateOnce(BACKSTAGE, 11, 20), 10, 21);
    });

    it('gain two quality with six to ten days left', () => {
      expectState(updateOnce(BACKSTAGE, 10, 20), 9, 22);
      expectState(updateOnce(BACKSTAGE, 6, 20), 5, 22);
    });

    it('gain three quality with one to five days left', () => {
      expectState(updateOnce(BACKSTAGE, 5, 20), 4, 23);
      expectState(updateOnce(BACKSTAGE, 1, 20), 0, 23);
    });

    it('lose all quality after the concert', () => {
      expectState(updateOnce(BACKSTAGE, 0, 20), -1, 0);
      expectState(updateOnce(BACKSTAGE, -1, 20), -2, 0);
    });

    it('do not exceed maximum quality', () => {
      expectState(updateOnce(BACKSTAGE, 15, 50), 14, 50);
      expectState(updateOnce(BACKSTAGE, 10, 49), 9, 50);
      expectState(updateOnce(BACKSTAGE, 5, 48), 4, 50);
    });
  });

  describe('Conjured items', () => {
    it('lose two quality before expiration', () => {
      expectState(updateOnce(CONJURED, 10, 20), 9, 18);
    });

    it('lose four quality on and after expiration', () => {
      expectState(updateOnce(CONJURED, 0, 20), -1, 16);
      expectState(updateOnce(CONJURED, -3, 20), -4, 16);
    });

    it('never lose quality below zero', () => {
      expectState(updateOnce(CONJURED, 5, 1), 4, 0);
      expectState(updateOnce(CONJURED, 5, 0), 4, 0);
      expectState(updateOnce(CONJURED, 0, 3), -1, 0);
    });

    it('recognize any name starting with Conjured', () => {
      expectState(updateOnce('Conjured Elixir of the Mongoose', 5, 10), 4, 8);
    });
  });

  describe('Inventory', () => {
    it('updates each item independently', () => {
      const items = [
        new Item(NORMAL, 10, 20),
        new Item(AGED_BRIE, 2, 0),
        new Item(SULFURAS, 0, 80),
      ];
      new GildedRose(items).updateQuality();

      expectState(items[0], 9, 19);
      expectState(items[1], 1, 1);
      expectState(items[2], 0, 80);
    });

    it('updates an item over multiple days across expiration', () => {
      const item = new Item(NORMAL, 2, 10);
      const gildedRose = new GildedRose([item]);

      gildedRose.updateQuality();
      gildedRose.updateQuality();
      expectState(item, 0, 8);

      gildedRose.updateQuality();
      expectState(item, -1, 6);
    });

    it('supports an empty inventory', () => {
      expect(new GildedRose([]).updateQuality()).toEqual([]);
    });
  });

  describe('Invalid input', () => {
    it('rejects a null inventory at construction', () => {
      expect(() => new GildedRose(null as unknown as Item[])).toThrow(TypeError);
    });

    it('rejects a null item', () => {
      const app = new GildedRose([null as unknown as Item]);
      expect(() => app.updateQuality()).toThrow(TypeError);
    });

    it('rejects an item with a null name', () => {
      const item = new Item(null as unknown as string, 5, 10);
      expect(() => new GildedRose([item]).updateQuality()).toThrow(TypeError);
    });
  });
});

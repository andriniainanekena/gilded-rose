import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GildedRose, Item } from '@/gilded-rose';

const NAMES = [
  '+5 Dexterity Vest',
  'Aged Brie',
  'Sulfuras, Hand of Ragnaros',
  'Backstage passes to a TAFKAL80ETC concert',
];
const DAYS = 3;
const REFERENCE = join(__dirname, '../resources/golden-master.txt');

function simulateItem(name: string, sellIn: number, quality: number): string {
  const item = new Item(name, sellIn, quality);
  const gildedRose = new GildedRose([item]);
  const states = [`${name}, ${sellIn}, ${quality}`];

  for (let day = 0; day < DAYS; day++) {
    gildedRose.updateQuality();
    states.push(`${item.sellIn},${item.quality}`);
  }

  return states.join(' -> ');
}

function simulateInventory(): string[] {
  const scenarios: string[] = [];

  for (const name of NAMES) {
    for (let sellIn = -2; sellIn <= 15; sellIn++) {
      for (let quality = 0; quality <= 50; quality++) {
        scenarios.push(simulateItem(name, sellIn, quality));
      }
    }
  }

  // Include the legendary item's actual quality in addition to the grid.
  for (let sellIn = -2; sellIn <= 15; sellIn++) {
    scenarios.push(simulateItem('Sulfuras, Hand of Ragnaros', sellIn, 80));
  }

  return scenarios;
}

it('preserves the original behavior across 3690 scenarios', () => {
  const scenarios = simulateInventory();
  expect(scenarios).toHaveLength(3690);
  const actual = scenarios.join('\n') + '\n';

  if (process.env.GOLDEN_UPDATE === 'true') {
    writeFileSync(REFERENCE, actual, { encoding: 'utf8', flag: 'wx' });
  }

  expect(actual).toBe(readFileSync(REFERENCE, 'utf8'));
});

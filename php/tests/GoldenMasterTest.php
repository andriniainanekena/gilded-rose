<?php

declare(strict_types=1);

namespace Tests;

use GildedRose\GildedRose;
use GildedRose\Item;
use PHPUnit\Framework\TestCase;

class GoldenMasterTest extends TestCase
{
    private const SULFURAS = 'Sulfuras, Hand of Ragnaros';
    private const NAMES = [
        '+5 Dexterity Vest',
        'Aged Brie',
        self::SULFURAS,
        'Backstage passes to a TAFKAL80ETC concert',
    ];
    private const DAYS = 3;
    private const REFERENCE = __DIR__ . '/resources/golden-master.txt';

    public function testBehaviorMatchesTheGoldenMaster(): void
    {
        $scenarios = $this->simulate();
        self::assertCount(3690, $scenarios);
        $actual = implode("\n", $scenarios) . "\n";

        if (getenv('GOLDEN_UPDATE') === 'true') {
            // Exclusive creation prevents accidental baseline replacement.
            $file = fopen(self::REFERENCE, 'xb');
            self::assertNotFalse($file);
            try {
                self::assertSame(strlen($actual), fwrite($file, $actual));
            } finally {
                fclose($file);
            }
        }

        self::assertFileExists(self::REFERENCE);
        self::assertSame(file_get_contents(self::REFERENCE), $actual);
    }

    /** @return list<string> */
    private function simulate(): array
    {
        $scenarios = [];
        foreach (self::NAMES as $name) {
            for ($sellIn = -2; $sellIn <= 15; $sellIn++) {
                for ($quality = 0; $quality <= 50; $quality++) {
                    $scenarios[] = $this->simulateItem($name, $sellIn, $quality);
                }
            }
        }

        // Include the legendary item's actual quality in addition to the grid.
        for ($sellIn = -2; $sellIn <= 15; $sellIn++) {
            $scenarios[] = $this->simulateItem(self::SULFURAS, $sellIn, 80);
        }

        return $scenarios;
    }

    private function simulateItem(string $name, int $sellIn, int $quality): string
    {
        $item = new Item($name, $sellIn, $quality);
        $rose = new GildedRose([$item]);
        $states = ["$name, $sellIn, $quality"];

        for ($day = 0; $day < self::DAYS; $day++) {
            $rose->updateQuality();
            $states[] = "{$item->sellIn},{$item->quality}";
        }

        return implode(' -> ', $states);
    }
}

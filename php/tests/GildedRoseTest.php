<?php

declare(strict_types=1);

namespace Tests;

use GildedRose\GildedRose;
use GildedRose\Item;
use PHPUnit\Framework\TestCase;

class GildedRoseTest extends TestCase
{
    private const NORMAL = '+5 Dexterity Vest';
    private const CONJURED = 'Conjured Mana Cake';
    private const AGED_BRIE = 'Aged Brie';
    private const SULFURAS = 'Sulfuras, Hand of Ragnaros';
    private const BACKSTAGE = 'Backstage passes to a TAFKAL80ETC concert';

    private function updateOnce(string $name, int $sellIn, int $quality): Item
    {
        $item = new Item($name, $sellIn, $quality);
        (new GildedRose([$item]))->updateQuality();

        return $item;
    }

    private function assertState(Item $item, int $sellIn, int $quality): void
    {
        self::assertSame($sellIn, $item->sellIn);
        self::assertSame($quality, $item->quality);
    }

    public function testNormalItemDegradesBeforeExpiration(): void
    {
        $this->assertState($this->updateOnce(self::NORMAL, 8, 15), 7, 14);
    }

    public function testNormalItemDegradesOnExpiration(): void
    {
        $this->assertState($this->updateOnce(self::NORMAL, 0, 15), -1, 13);
    }

    public function testExpiredNormalItemDegradesTwice(): void
    {
        $this->assertState($this->updateOnce(self::NORMAL, -4, 15), -5, 13);
    }

    public function testNormalItemStaysAtMinimumQuality(): void
    {
        $this->assertState($this->updateOnce(self::NORMAL, 4, 0), 3, 0);
    }

    public function testExpiredNormalItemRespectsMinimumQuality(): void
    {
        $this->assertState($this->updateOnce(self::NORMAL, 0, 1), -1, 0);
        $this->assertState($this->updateOnce(self::NORMAL, -2, 0), -3, 0);
    }

    public function testAgedBrieImprovesBeforeExpiration(): void
    {
        $this->assertState($this->updateOnce(self::AGED_BRIE, 4, 12), 3, 13);
    }

    public function testAgedBrieImprovesTwiceOnExpiration(): void
    {
        $this->assertState($this->updateOnce(self::AGED_BRIE, 0, 12), -1, 14);
    }

    public function testAgedBrieRespectsMaximumQuality(): void
    {
        $this->assertState($this->updateOnce(self::AGED_BRIE, 4, 50), 3, 50);
    }

    public function testExpiredAgedBrieRespectsMaximumQuality(): void
    {
        $this->assertState($this->updateOnce(self::AGED_BRIE, 0, 49), -1, 50);
        $this->assertState($this->updateOnce(self::AGED_BRIE, -2, 50), -3, 50);
    }

    public function testSulfurasRemainsUnchanged(): void
    {
        $this->assertState($this->updateOnce(self::SULFURAS, 0, 80), 0, 80);
    }

    public function testSulfurasIgnoresNegativeSellIn(): void
    {
        $this->assertState($this->updateOnce(self::SULFURAS, -2, 80), -2, 80);
    }

    public function testBackstagePassesGainOneQuality(): void
    {
        $this->assertState($this->updateOnce(self::BACKSTAGE, 14, 18), 13, 19);
        $this->assertState($this->updateOnce(self::BACKSTAGE, 11, 18), 10, 19);
    }

    public function testBackstagePassesGainTwoQuality(): void
    {
        $this->assertState($this->updateOnce(self::BACKSTAGE, 10, 18), 9, 20);
        $this->assertState($this->updateOnce(self::BACKSTAGE, 6, 18), 5, 20);
    }

    public function testBackstagePassesGainThreeQuality(): void
    {
        $this->assertState($this->updateOnce(self::BACKSTAGE, 5, 18), 4, 21);
        $this->assertState($this->updateOnce(self::BACKSTAGE, 1, 18), 0, 21);
    }

    public function testBackstagePassesExpireAtZeroQuality(): void
    {
        $this->assertState($this->updateOnce(self::BACKSTAGE, 0, 18), -1, 0);
        $this->assertState($this->updateOnce(self::BACKSTAGE, -2, 18), -3, 0);
    }

    public function testBackstagePassesRespectMaximumQuality(): void
    {
        $this->assertState($this->updateOnce(self::BACKSTAGE, 12, 50), 11, 50);
        $this->assertState($this->updateOnce(self::BACKSTAGE, 10, 49), 9, 50);
        $this->assertState($this->updateOnce(self::BACKSTAGE, 5, 48), 4, 50);
    }

    public function testConjuredItemDegradesTwiceBeforeExpiration(): void
    {
        $this->assertState($this->updateOnce(self::CONJURED, 10, 20), 9, 18);
    }

    public function testConjuredItemDegradesFourTimesAfterExpiration(): void
    {
        $this->assertState($this->updateOnce(self::CONJURED, 0, 20), -1, 16);
        $this->assertState($this->updateOnce(self::CONJURED, -3, 20), -4, 16);
    }

    public function testConjuredItemRespectsMinimumQuality(): void
    {
        $this->assertState($this->updateOnce(self::CONJURED, 5, 1), 4, 0);
        $this->assertState($this->updateOnce(self::CONJURED, 5, 0), 4, 0);
        $this->assertState($this->updateOnce(self::CONJURED, 0, 3), -1, 0);
    }

    public function testConjuredPrefixSelectsConjuredUpdater(): void
    {
        $this->assertState($this->updateOnce('Conjured Elixir of the Mongoose', 5, 10), 4, 8);
    }

    public function testInventoryUpdatesItemsIndependently(): void
    {
        $items = [
            new Item(self::NORMAL, 8, 15),
            new Item(self::AGED_BRIE, 3, 12),
            new Item(self::SULFURAS, 0, 80),
        ];
        (new GildedRose($items))->updateQuality();

        $this->assertState($items[0], 7, 14);
        $this->assertState($items[1], 2, 13);
        $this->assertState($items[2], 0, 80);
    }

    public function testNormalItemCrossesExpirationOverSeveralDays(): void
    {
        $item = new Item(self::NORMAL, 2, 12);
        $rose = new GildedRose([$item]);

        $rose->updateQuality();
        $rose->updateQuality();
        $this->assertState($item, 0, 10);

        $rose->updateQuality();
        $this->assertState($item, -1, 8);
    }

    public function testNullInventoryIsRejected(): void
    {
        $this->expectException(\TypeError::class);
        new GildedRose(null);
    }

    public function testNullItemIsRejected(): void
    {
        $this->expectException(\TypeError::class);
        (new GildedRose([null]))->updateQuality();
    }

    public function testNullNameIsRejected(): void
    {
        $this->expectException(\TypeError::class);
        new Item(null, 5, 10);
    }

    public function testUninitializedNameIsRejected(): void
    {
        $item = new Item(self::NORMAL, 5, 10);
        unset($item->name);

        $this->expectException(\TypeError::class);
        (new GildedRose([$item]))->updateQuality();
    }

    public function testEmptyInventory(): void
    {
        (new GildedRose([]))->updateQuality();
        $this->addToAssertionCount(1);
    }
}

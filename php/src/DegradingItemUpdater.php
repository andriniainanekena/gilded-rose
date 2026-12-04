<?php

declare(strict_types=1);

namespace GildedRose;

class DegradingItemUpdater extends BaseItemUpdater
{
    public function __construct(private int $dailyRate)
    {
    }

    protected function updateQualityForTheDay(Item $item): void
    {
        $this->decreaseQuality($item, $this->dailyRate);
    }

    protected function updateQualityOnceExpired(Item $item): void
    {
        $this->decreaseQuality($item, $this->dailyRate);
    }
}

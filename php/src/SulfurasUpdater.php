<?php

declare(strict_types=1);

namespace GildedRose;

class SulfurasUpdater implements ItemUpdater
{
    public function update(Item $item): void
    {
        // Legendary items never change.
    }
}

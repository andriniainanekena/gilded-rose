# Gilded Rose

This is the Gilded Rose kata in TypeScript.

## Getting started

Install dependencies

```sh
npm install
```

## Run the unit tests from the Command-Line

There are two unit test frameworks to choose from, Jest and Mocha.

```sh
npm run test:jest
```

To run all tests in watch mode

```sh
npm run test:jest:watch
```

Mocha

```sh
npm run test:mocha
```


## Run the TextTest fixture from the Command-Line

_You may need to install `ts-node`_

```sh
npx ts-node test/golden-master-text-test.ts
```

Or with number of days as args:
```sh
npx ts-node test/golden-master-text-test.ts 10
```

You should make sure the command shown above works when you execute it in a terminal before trying to use TextTest (see below).


## Run the TextTest approval test that comes with this project

There are instructions in the [TextTest Readme](../texttests/README.md) for setting up TextTest. You will need to specify the Python executable and interpreter in [config.gr](../texttests/config.gr). Uncomment these lines:

    executable:${TEXTTEST_HOME}/python/texttest_fixture.py
    interpreter:python

## Refactoring notes

Characterization tests and a golden master protect the original rules.
The Item model is unchanged.

- GildedRose delegates each update to the strategy selected by ItemUpdaterFactory.
- BaseItemUpdater applies the daily quality change, decreases sellIn and applies
  the expiration adjustment when needed.
- DegradingItemUpdater uses a daily rate of 1 for normal items and 2 for items
  whose names start with Conjured. The rate is applied again after expiration.
- AgedBrieUpdater, BackstagePassUpdater and SulfurasUpdater handle their own rules.
- To add an item behavior, implement an updater and register it in the factory.
- Null inventories, items and names are rejected with a TypeError.

Run the refactoring checks from this directory:

```sh
npm run compile -- --noEmit --skipLibCheck
GOLDEN_UPDATE=false npm run test:jest -- --runInBand --ci --runTestsByPath test/jest/gilded-rose.spec.ts test/jest/golden-master.spec.ts
```

The compile flag skips dependency declaration checks, not project source checks.
The golden master remains the reference for the original item categories.

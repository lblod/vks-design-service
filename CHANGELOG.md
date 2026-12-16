# vks-design-service

## 1.1.0

### Minor Changes

- [#25](https://github.com/lblod/vks-design-service/pull/25) [`25c04e2`](https://github.com/lblod/vks-design-service/commit/25c04e2fa0d4c7f711743b628182b63406fc6205) Thanks [@abeforgit](https://github.com/abeforgit)! - BREAKING: return traffic-signal-list-items instead of a direct list of traffic-signals

## 1.0.0

### Major Changes

- [#23](https://github.com/lblod/vks-design-service/pull/23) [`abf5b91`](https://github.com/lblod/vks-design-service/commit/abf5b91e12c7f7b1cd5de5ff6e6624284db8079a) Thanks [@lagartoverde](https://github.com/lagartoverde)! - Changed MOW_ENDPOINT to MOW_BASE_URL, if your mow endpoint was http://roadsigns.lblod.info/sparql your MOW_BASE_URL should be http://roadsigns.lblod.info/
  Added instructions and mainSigns to the query of the traffic signal concepts

## 0.5.2

### Patch Changes

- [#24](https://github.com/lblod/vks-design-service/pull/24) [`8b1131a`](https://github.com/lblod/vks-design-service/commit/8b1131ac1c1d0d2e6bd285db609737c2f49513c9) Thanks [@elpoelma](https://github.com/elpoelma)! - Remove erroneous graph statement from measure-concepts sparql query

## 0.5.1

### Patch Changes

- [#22](https://github.com/lblod/vks-design-service/pull/22) [`d95b3cf`](https://github.com/lblod/vks-design-service/commit/d95b3cfbe97c157f8d829b4303ec5a1be9ef027b) Thanks [@abeforgit](https://github.com/abeforgit)! - Filter out removed signs

## 0.5.0

### Minor Changes

- [#20](https://github.com/lblod/vks-design-service/pull/20) [`e18e9b6`](https://github.com/lblod/vks-design-service/commit/e18e9b621282084fc55f66b4a8353fe958a87d2c) Thanks [@piemonkey](https://github.com/piemonkey)! - Add configuration option to switch auth method

## 0.4.2

### Patch Changes

- [`bddf7bd`](https://github.com/lblod/vks-design-service/commit/bddf7bd19fb195bd099dd58f4c8fd050f2354b09) Thanks [@piemonkey](https://github.com/piemonkey)! - Refactor zod schemas

## 0.4.1

### Patch Changes

- [`d161c5f`](https://github.com/lblod/vks-design-service/commit/d161c5ff8b2e76c3e76e621bf070f5a21a779364) Thanks [@abeforgit](https://github.com/abeforgit)! - Fix crash when a sign has no categories

## 0.4.0

### Minor Changes

- [#16](https://github.com/lblod/vks-design-service/pull/16) [`354066a`](https://github.com/lblod/vks-design-service/commit/354066af7ab31e740e62065281d5559dacbdce05) Thanks [@lagartoverde](https://github.com/lagartoverde)! - Add roadsigns concepts to the data returned by the service

- [#15](https://github.com/lblod/vks-design-service/pull/15) [`93f392e`](https://github.com/lblod/vks-design-service/commit/93f392ea3ea1284b0cbfbf05e6e9dd69738356cd) Thanks [@piemonkey](https://github.com/piemonkey)! - Add design-status field to traffic signals

## 0.3.1

### Patch Changes

- [#14](https://github.com/lblod/vks-design-service/pull/14) [`c9d557e`](https://github.com/lblod/vks-design-service/commit/c9d557e449f9439867dff2db931031521b972dab) Thanks [@abeforgit](https://github.com/abeforgit)! - fix: include regulatory notation in signal queries

## 0.3.0

### Minor Changes

- [#12](https://github.com/lblod/vks-design-service/pull/12) [`a7671e2`](https://github.com/lblod/vks-design-service/commit/a7671e2fccd5095e1b0bdd254e321c7dc41988c8) Thanks [@piemonkey](https://github.com/piemonkey)! - Include details of inconsistencies between the signal concepts in designs and in measure concepts

### Patch Changes

- [#13](https://github.com/lblod/vks-design-service/pull/13) [`7fa8fc6`](https://github.com/lblod/vks-design-service/commit/7fa8fc6e9d01101d656ab737a1da02b367c021f1) Thanks [@abeforgit](https://github.com/abeforgit)! - Make sure to fetch variable instance values as a sudo query

## 0.2.0

### Minor Changes

- [#11](https://github.com/lblod/vks-design-service/pull/11) [`fef154e`](https://github.com/lblod/vks-design-service/commit/fef154e1673597e8170055436c6346d5859ba8f4) Thanks [@elpoelma](https://github.com/elpoelma)! - Add initial support for authentication and authorization

## 0.1.0

### Minor Changes

- [`1e90df3`](https://github.com/lblod/vks-design-service/commit/1e90df3c3c44753af6d5e61a5059b6d487437919) Thanks [@elpoelma](https://github.com/elpoelma)! - Add support for filling in variables

## 0.0.1

### Patch Changes

- [`1ef4bbd`](https://github.com/lblod/vks-design-service/commit/1ef4bbd69ac6d2bc38526523d67820b892cac0ab) Thanks [@elpoelma](https://github.com/elpoelma)! - Initial version

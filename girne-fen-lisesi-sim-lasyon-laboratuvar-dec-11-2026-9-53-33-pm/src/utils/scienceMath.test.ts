import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateTransformedFunction,
  computeStatistics,
  computeKinematicsSeries,
  computeBuoyancyState,
  buildAtomDescriptor,
  validateMoleculeComposition,
} from './scienceMath';

test('evaluateTransformedFunction computes linear, absolute, and quadratic shifts accurately', () => {
  assert.equal(evaluateTransformedFunction(5, { a: 2, r: 3, k: 4, mode: 'linear' }), 8);
  assert.equal(evaluateTransformedFunction(1, { a: -1, r: 3, k: 5, mode: 'abs' }), 3);
  assert.equal(evaluateTransformedFunction(4, { a: 1, r: 2, k: 1, mode: 'quadratic' }), 5);
});

test('computeStatistics calculates mean, median, mode, range, and stdDev', () => {
  const stats = computeStatistics([10, 20, 20, 30, 40]);
  assert.equal(stats.count, 5);
  assert.equal(stats.mean, 24);
  assert.equal(stats.median, 20);
  assert.deepEqual(stats.modes, [20]);
  assert.equal(stats.range, 30);
});

test('computeKinematicsSeries obeys x = v0*t + 0.5*a*t^2 and v = v0 + a*t', () => {
  const series = computeKinematicsSeries(4, 2, 3, 1);
  assert.equal(series.length, 4);
  assert.deepEqual(series[3], { t: 3, v: 10, x: 21, a: 2 });
});

test('computeBuoyancyState classifies floating vs sinking objects by density', () => {
  const wood = computeBuoyancyState(1000, 0.6, 1.0, 10);
  assert.equal(wood.status, 'Yüzüyor');
  assert.equal(wood.weightN, 6);
  assert.equal(wood.buoyantForceN, 6);
  assert.equal(wood.submergedRatio, 0.6);

  const iron = computeBuoyancyState(1000, 7.8, 1.0, 10);
  assert.equal(iron.status, 'Batıyor');
  assert.equal(iron.submergedRatio, 1);
  assert.equal(iron.buoyantForceN, 10);
});

test('buildAtomDescriptor builds electron configuration, mass number, and ion charge', () => {
  const naPlus = buildAtomDescriptor(11, 12, 10);
  assert.equal(naPlus.symbol, 'Na');
  assert.equal(naPlus.massNumber, 23);
  assert.equal(naPlus.netCharge, 1);
  assert.equal(naPlus.ionType, 'Katyon (+)');
  assert.equal(naPlus.electronConfig, '1s² 2s² 2p⁶');
});

test('validateMoleculeComposition validates scientific octet/dublet compounds', () => {
  const water = validateMoleculeComposition({ H: 2, O: 1 });
  assert.equal(water.valid, true);
  assert.equal(water.formula, 'H₂O');

  const invalid = validateMoleculeComposition({ H: 5, O: 1 });
  assert.equal(invalid.valid, false);
});

import { Material } from './Material';
import { getEffectiveMaterials, getFoodCost } from './Variant';

const material = (id: number, price: number): Material => ({
  id,
  name: `Material ${id}`,
  price,
  unit: 'gram',
  createdAt: '2024-03-20T00:00:00.000Z',
  weeklyUsage: 0,
  purchaseUnit: 'Kg',
  purchaseUnitSize: 1000,
  minimumStock: 0,
  normalStock: 0,
  isStockCheckRequired: false,
  suppliers: [],
});

const coffee = material(1, 100);
const milk = material(2, 20);
const syrup = material(3, 50);

const amountOf = (item: Material, amount: number) => ({
  materialId: item.id,
  amount,
  material: item,
});

describe('getEffectiveMaterials', () => {
  it('inherits every product material when the variant has none', () => {
    expect(
      getEffectiveMaterials([amountOf(coffee, 18), amountOf(milk, 150)], [])
    ).toEqual([
      { ...amountOf(coffee, 18), source: 'product' },
      { ...amountOf(milk, 150), source: 'product' },
    ]);
  });

  it('adds variant-only materials after the inherited ones', () => {
    expect(
      getEffectiveMaterials([amountOf(coffee, 18)], [amountOf(syrup, 15)])
    ).toEqual([
      { ...amountOf(coffee, 18), source: 'product' },
      { ...amountOf(syrup, 15), source: 'variant' },
    ]);
  });

  it('replaces the product amount when the variant lists the same material', () => {
    expect(
      getEffectiveMaterials(
        [amountOf(coffee, 18), amountOf(milk, 150)],
        [amountOf(milk, 200)]
      )
    ).toEqual([
      { ...amountOf(coffee, 18), source: 'product' },
      { ...amountOf(milk, 200), source: 'override' },
    ]);
  });

  it('keeps only the variant materials when the product has none', () => {
    expect(getEffectiveMaterials([], [amountOf(syrup, 15)])).toEqual([
      { ...amountOf(syrup, 15), source: 'variant' },
    ]);
  });

  it('returns nothing when neither has materials', () => {
    expect(getEffectiveMaterials([], [])).toEqual([]);
  });
});

describe('getFoodCost', () => {
  it('sums price times amount', () => {
    expect(getFoodCost([amountOf(coffee, 18), amountOf(milk, 150)])).toBe(
      18 * 100 + 150 * 20
    );
  });

  it('is zero for no materials', () => {
    expect(getFoodCost([])).toBe(0);
  });
});

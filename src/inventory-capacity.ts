import { ITEM_DEFS, RESOURCES, type Resource } from './items';

// These are existing save-format limits, not carrying-weight or balance limits.
export const MAX_RESOURCE_COUNT = 1_000_000_000;
export const MAX_EQUIPMENT_COUNT = 10_000;

export function countFits(
  current: number,
  incoming: number,
  consumed = 0,
): boolean {
  return (
    Number.isFinite(current) &&
    current >= 0 &&
    current <= MAX_RESOURCE_COUNT &&
    Number.isSafeInteger(incoming) &&
    incoming >= 0 &&
    Number.isSafeInteger(consumed) &&
    consumed >= 0 &&
    consumed <= current &&
    Number.isFinite(current - consumed + incoming) &&
    current - consumed + incoming <= MAX_RESOURCE_COUNT
  );
}

/** Check a whole output bundle before spending inputs or granting any rewards. */
export function resourceOutputFailure(
  inventory: Record<Resource, number>,
  outputs: Partial<Record<Resource, number>>,
  consumed: Partial<Record<Resource, number>> = {},
): string | undefined {
  for (const [key, amount] of Object.entries(outputs)) {
    const resource = RESOURCES.find((item) => item === key);
    if (
      !resource ||
      !Number.isSafeInteger(inventory[resource]) ||
      !countFits(inventory[resource], amount, consumed[resource] ?? 0)
    )
      return resource
        ? `Make room for ${ITEM_DEFS[resource].name.toLowerCase()} in your satchel before continuing.`
        : 'That output is not a known resource.';
  }
}

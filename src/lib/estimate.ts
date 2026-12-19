// PLACEHOLDER ratios until real ratios are confirmed. Do not show as final quotes.
export const RATIOS = { sqftPerCrewDay: 2500, crewSize: 4, workstationsPerTruck: 40 };

export function estimate(squareFeet: number, workstations: number) {
  const sf = Math.max(0, squareFeet);
  const crewDays = Math.ceil(sf / RATIOS.sqftPerCrewDay);
  return {
    crewDays,
    crewSize: RATIOS.crewSize,
    trucks: Math.ceil(Math.max(0, workstations) / RATIOS.workstationsPerTruck),
  };
}

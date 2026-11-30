export const FIRST_SKILL_STAGE = 1;
export const CELLS_STAGE = 2;
export const PRESSURE_STAGE = 3;

export const CELL_ROUTES = [
  { route: 'main', action: 'Mở cổng chính', title: 'Cổng chính', kind: 'gate', formation: ['guard', 'slime'] },
  { route: 'service', action: 'Gạt chốt bảo trì', title: 'Lối bảo trì', kind: 'pipes', formation: ['caster'] },
];

export function openingSites(chapter, guide) {
  const at = (x, y) => ({ x: guide.x + x, y: guide.y + y });
  switch (chapter) {
    case FIRST_SKILL_STAGE:
      return { objectives: [at(-160, -180)], boss: at(140, -113), nearbyCamp: { x: 1240, y: 1890 } };
    case CELLS_STAGE:
      return {
        objectives: [at(-148, -230), at(240, -255)], rescue: at(30, -468), boss: at(145, -530),
        nearbyCamp: { x: 1130, y: 1180 },
      };
    case PRESSURE_STAGE:
      return { objectives: [at(156, -210), at(-180, -310)], boss: at(-10, -590), nearbyCamp: { x: 1490, y: 2150 } };
    default: return null;
  }
}

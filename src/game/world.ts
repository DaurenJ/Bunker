// Симуляция игры. Состояние: sim/core.ts, общие типы и константы: sim/shared.ts,
// методы по темам: sim/*.ts. Здесь реэкспорт, чтобы внешние импорты не менялись.
export * from "./sim/shared";
export { Sim } from "./sim/core";

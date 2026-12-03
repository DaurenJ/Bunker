// Фасад: код разложен по файлам в city/, внешние импорты остаются прежними.
export { type Circle, type PropType, type CityProp, type Gate, type WallSeg, type Road, type Building, type Decal, type City, roadAt, LOT_R, generateCity, citySolids } from "./city/model";
export { paintCityBase, paintCityGround, cityOutside, dropCityGround, paintRoadsOutside } from "./city/ground";
export { paintCityProps, dropCityProps } from "./city/props";
export { paintCityRim, paintCityWalls, dropCityRim } from "./city/rim";

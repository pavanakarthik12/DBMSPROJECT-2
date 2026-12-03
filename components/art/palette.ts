/**
 * Illustration palette — derived from the VJIT asset-sheet colours recorded in
 * the original project (crimson #DC143C, navy #1C2951) plus warm paper tones
 * and a marigold accent for light and food.
 */
export const P = {
  ink: '#1C2951',
  inkSoft: '#4F5F90',
  inkPale: '#C9D0E3',
  brand: '#DC143C',
  brandDeep: '#B71234',
  brandPale: '#FBC9D1',
  paper: '#FAF7F2',
  paper2: '#F4EFE6',
  paper3: '#EAE3D6',
  paper4: '#DCD2C0',
  marigold: '#EFA52B',
  marigoldPale: '#FDF0D5',
  leaf: '#3F7D5C',
  leafPale: '#CFE3D5',
  white: '#FFFFFF',
  skin: '#C98B5E',
  skinDeep: '#A86E45',
  steel: '#D7DBE5',
};

export const stroke = { stroke: P.ink, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

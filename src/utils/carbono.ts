// Fórmula baseada no padrão INPE:
// 1 km² = 100 hectares × 150 tC/ha = 15.000 toneladas de carbono
export function calcularCarbono(areaKm2: number): string {
  const toneladas = areaKm2 * 15000;
  if (toneladas >= 1_000_000) {
    return (toneladas / 1_000_000).toFixed(2) + ' Mt CO₂';
  }
  if (toneladas >= 1_000) {
    return (toneladas / 1_000).toFixed(1) + ' kt CO₂';
  }
  return toneladas.toLocaleString('pt-BR') + ' t CO₂';
}
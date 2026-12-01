// Só para testes: cores hex usadas no SVG, fora do grupo do símbolo oficial (que mantém as cores da marca).
export function coresUsadas(svg: string): string[] {
  const semMarca = svg.replace(/<g data-marca="simbolo">[\s\S]*?<!--\/marca-->/g, '');
  return [...new Set((semMarca.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map((c) => c.toLowerCase()))];
}

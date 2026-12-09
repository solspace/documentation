export function getSearchExpression(query: string) {
  const terms = query.trim().split(/\s+/).sort((a, b) => b.length - a.length);
  const alternatives = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return new RegExp(`(${alternatives})`, 'gi');
}

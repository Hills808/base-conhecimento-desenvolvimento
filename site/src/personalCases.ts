export const billingKey = 'curva-aberta-cobranca-v1';
export type PersonalCase = { input: string; prediction: string };
const integer = /^(0|[1-9]\d{0,8})$/;

export function expectedFor(input: string, billing: boolean): string | undefined {
  if (input.length > 600) return;
  const lines = input.trim().split(/\r?\n/);
  if (!billing) {
    if (lines.length !== 2 || !lines.every(line => integer.test(line))) return;
    const [order, stock] = lines.map(Number);
    return order > stock ? '409 faltam=' + (order-stock) : '200 saldo=' + (stock-order);
  }
  if (lines.length > 12) return;
  const ids = new Set<string>();
  const result = [];
  for (const line of lines) {
    const match = /^([1-9]\d{0,8}) (aberto|pago) (0|[1-9]\d{0,8})$/.exec(line);
    if (!match || ids.has(match[1])) return;
    ids.add(match[1]);
    if (match[2] === 'aberto' && Number(match[3]) > 30) result.push(match[1]);
  }
  return '200 [' + result.join(',') + ']';
}
export function recentCases(first: PersonalCase[] = [], second: PersonalCase[] = []) {
  return [...second, ...first].filter((item,i,all) => all.findIndex(c => c.input === item.input) === i).slice(0,6);
}

export function uniquePermutations(number: string): string[] {
  const result = new Set<string>();
  const build = (prefix: string, rest: string) => {
    if (!rest.length) { result.add(prefix); return; }
    [...new Set(rest)].forEach(d => build(prefix + d, rest.replace(d, '')));
  };
  build('', number);
  return [...result];
}

export function combinations(arr: string[], k: number): string[][] {
  const result: string[][] = [];
  const pick = (start: number, cur: string[]) => {
    if (cur.length === k) { result.push([...cur]); return; }
    for (let i = start; i < arr.length; i++) { cur.push(arr[i]); pick(i + 1, cur); cur.pop(); }
  };
  pick(0, []);
  return result;
}

export function doorNumbers(input: string): string[] {
  if (input.length === 3) return uniquePermutations(input);
  if (input.length === 4) {
    const combos = combinations(input.split(''), 3);
    const set = new Set<string>();
    combos.forEach(c => uniquePermutations(c.join('')).forEach(n => set.add(n)));
    return [...set];
  }
  return uniquePermutations(input);
}

export function doorLabel(input: string): string {
  return `${doorNumbers(input).length} ประตู`;
}
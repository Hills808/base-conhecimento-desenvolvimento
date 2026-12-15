export function outputLines(value: string): string[] {
  return value.trim().replace(/\r\n?/g, '\n').split('\n').map(line => line.trimEnd());
}

export function sameOutput(actual: string, expected: string): boolean {
  return outputLines(actual).join('\n') === outputLines(expected).join('\n');
}

function line(level: string, message: string): string {
  return `${new Date().toISOString()} ${level} ${message}`;
}

export const logger = {
  info: (message: string) => console.log(line('INFO', message)),
  warn: (message: string) => console.warn(line('WARN', message)),
  error: (message: string, error: unknown) => console.error(line('ERROR', message), error),
};

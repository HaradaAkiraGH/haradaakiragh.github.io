export function characterTitle(title?: string | null) {
  const value = title?.trim();
  return value && !['—', '–', '-'].includes(value) ? value : '';
}

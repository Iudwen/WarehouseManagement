export const generateTransactionCode = (
  prefix: 'PN' | 'PX' | 'DC',
  maKho: string
): string => {
  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}_${maKho}_${dateStr}_${randomSuffix}`;
};

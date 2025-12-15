/**
 * Format number with Vietnamese locale (thousands separators)
 */
export function formatNumber(value: number, decimals: number = 0): string {
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format currency in VNĐ
 */
export function formatCurrency(value: number): string {
  return `${formatNumber(value, 0)} VNĐ`;
}


export function formatCurrency(amount: number, currency: string = 'Ks'): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return `0 ${currency}`;
  }
  const formatted = Math.round(amount).toLocaleString('en-US');
  return `${formatted} ${currency}`;
}

export function formatNumber(val: number, decimals: number = 0): string {
  if (isNaN(val)) return '0';
  return val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

export function formatDate(dateStringOrDate: string | Date | undefined): string {
  if (!dateStringOrDate) return 'N/A';
  const d = typeof dateStringOrDate === 'string' ? new Date(dateStringOrDate) : dateStringOrDate;
  if (isNaN(d.getTime())) return 'Invalid Date';
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(dateStringOrDate: string | Date | undefined): string {
  if (!dateStringOrDate) return 'N/A';
  const d = typeof dateStringOrDate === 'string' ? new Date(dateStringOrDate) : dateStringOrDate;
  if (isNaN(d.getTime())) return 'Invalid Date';
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

export function calculateLineTotal(
  quantity: number,
  unitPrice: number,
  additionalPrice: number = 0,
  discountPercent: number = 0,
  taxPercent: number = 0,
  isFoc: boolean = false
): {
  gross: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
} {
  if (isFoc) {
    return { gross: 0, discountAmount: 0, taxAmount: 0, total: 0 };
  }
  const baseRate = unitPrice + additionalPrice;
  const gross = quantity * baseRate;
  const discountAmount = gross * (discountPercent / 100);
  const taxable = gross - discountAmount;
  const taxAmount = taxable * (taxPercent / 100);
  const total = taxable + taxAmount;
  return { gross, discountAmount, taxAmount, total };
}

export function getExpiryStatus(expiryDate?: string): {
  status: 'expired' | 'expiring_soon' | 'fresh' | 'none';
  label: string;
  daysLeft: number;
} {
  if (!expiryDate) {
    return { status: 'none', label: 'No Expiry', daysLeft: 9999 };
  }
  const now = new Date();
  const exp = new Date(expiryDate);
  if (isNaN(exp.getTime())) {
    return { status: 'none', label: expiryDate, daysLeft: 9999 };
  }
  const diffTime = exp.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { status: 'expired', label: `Expired (${Math.abs(diffDays)}d ago)`, daysLeft: diffDays };
  } else if (diffDays <= 90) {
    return { status: 'expiring_soon', label: `Expiring Soon (${diffDays}d)`, daysLeft: diffDays };
  } else if (diffDays <= 180) {
    return { status: 'expiring_soon', label: `Expires in ${Math.round(diffDays / 30)} mos`, daysLeft: diffDays };
  } else {
    return { status: 'fresh', label: `Fresh (${formatDate(expiryDate)})`, daysLeft: diffDays };
  }
}


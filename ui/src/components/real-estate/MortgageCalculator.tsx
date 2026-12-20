'use client';

import { useMemo, useState } from 'react';
import { Calculator, Percent, ShieldCheck } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Badge } from '../data-display/Badge';
import { Button } from '../primitives/Button';

export interface MortgageCalculatorProps {
  defaultPrice?: number;
  defaultDownPaymentPercent?: number;
  defaultInterestRate?: number;
  defaultTermYears?: 15 | 20 | 30;
  propertyTaxRatePercent?: number;
  annualInsurance?: number;
  monthlyHoa?: number;
  onPreQualify?: (summary: {
    propertyPrice: number;
    loanAmount: number;
    monthlyTotal: number;
  }) => void;
  className?: string;
}

export function MortgageCalculator({
  defaultPrice = 850_000,
  defaultDownPaymentPercent = 20,
  defaultInterestRate = 6.25,
  defaultTermYears = 30,
  propertyTaxRatePercent = 1.15,
  annualInsurance = 2_400,
  monthlyHoa = 320,
  onPreQualify,
  className,
}: MortgageCalculatorProps) {
  const [price, setPrice] = useState(defaultPrice);
  const [downPct, setDownPct] = useState(defaultDownPaymentPercent);
  const [rate, setRate] = useState(defaultInterestRate);
  const [termYears, setTermYears] = useState<15 | 20 | 30>(defaultTermYears);

  const breakdown = useMemo(() => {
    const downAmount = Math.round((price * downPct) / 100);
    const loanAmount = Math.max(0, price - downAmount);
    const monthlyRate = rate / 100 / 12;
    const totalPayments = termYears * 12;

    const principalAndInterest =
      monthlyRate === 0
        ? loanAmount / totalPayments
        : (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
          (Math.pow(1 + monthlyRate, totalPayments) - 1);

    const monthlyTax = (price * (propertyTaxRatePercent / 100)) / 12;
    const monthlyInsurance = annualInsurance / 12;
    const total = principalAndInterest + monthlyTax + monthlyInsurance + monthlyHoa;

    const safeTotal = total || 1;
    return {
      downAmount,
      loanAmount,
      principalAndInterest: Math.round(principalAndInterest),
      monthlyTax: Math.round(monthlyTax),
      monthlyInsurance: Math.round(monthlyInsurance),
      monthlyHoa,
      total: Math.round(total),
      piPct: (principalAndInterest / safeTotal) * 100,
      taxPct: (monthlyTax / safeTotal) * 100,
      insPct: (monthlyInsurance / safeTotal) * 100,
      hoaPct: (monthlyHoa / safeTotal) * 100,
    };
  }, [price, downPct, rate, termYears, propertyTaxRatePercent, annualInsurance, monthlyHoa]);

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-ui-line bg-ui-card ui-raised',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ui-line px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-ui-primary/8 text-ui-primary">
            <Calculator className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ui-text">Mortgage &amp; Payment Estimator</h3>
            <p className="text-xs text-ui-muted">Real-time amortization, tax, insurance &amp; HOA breakdown</p>
          </div>
        </div>
        <Badge variant="info" size="sm">
          {termYears}-Yr Fixed
        </Badge>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-2">
        {/* Controls */}
        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-ui-muted">Property Value</span>
              <span className="font-mono font-semibold text-ui-text tabular-nums">
                ${price.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={150_000}
              max={3_000_000}
              step={25_000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              aria-label="Property Value"
              className="h-1.5 w-full accent-[var(--ui-secondary)] cursor-pointer"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-ui-muted">Down Payment ({downPct}%)</span>
              <span className="font-mono font-semibold text-ui-text tabular-nums">
                ${breakdown.downAmount.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={downPct}
              onChange={(e) => setDownPct(Number(e.target.value))}
              aria-label="Down Payment Percentage"
              className="h-1.5 w-full accent-[var(--ui-secondary)] cursor-pointer"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-ui-muted">
                Interest Rate <Percent className="h-3 w-3" />
              </span>
              <span className="font-mono font-semibold text-ui-text tabular-nums">
                {rate.toFixed(2)}% APR
              </span>
            </div>
            <input
              type="range"
              min={3.0}
              max={10.0}
              step={0.125}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              aria-label="Interest Rate"
              className="h-1.5 w-full accent-[var(--ui-secondary)] cursor-pointer"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-ui-muted">Loan Term</span>
            <div className="grid grid-cols-3 gap-2">
              {([15, 20, 30] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setTermYears(yr)}
                  className={cn(
                    'h-9 rounded-xl border text-xs font-semibold transition-all cursor-pointer tabular-nums',
                    termYears === yr
                      ? 'border-ui-primary bg-ui-primary text-ui-primary-foreground'
                      : 'border-ui-line bg-ui-card text-ui-text hover:border-ui-primary/40',
                  )}
                >
                  {yr} Years
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Breakdown Summary */}
        <div className="flex flex-col justify-between rounded-2xl border border-ui-line bg-ui-surface-subtle/50 p-4">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-ui-muted">Estimated Monthly Payment</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-ui-text tabular-nums">
                  ${breakdown.total.toLocaleString()}
                  <span className="ml-1 text-xs font-normal text-ui-muted">/mo</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-ui-muted">Loan Principal</p>
                <p className="font-mono text-xs font-semibold text-ui-text tabular-nums">
                  ${breakdown.loanAmount.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Proportional Bar */}
            <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-ui-line">
              <div style={{ width: `${breakdown.piPct}%` }} className="bg-ui-primary transition-all" />
              <div style={{ width: `${breakdown.taxPct}%` }} className="bg-ui-secondary transition-all" />
              <div style={{ width: `${breakdown.insPct}%` }} className="bg-emerald-500 transition-all" />
              <div style={{ width: `${breakdown.hoaPct}%` }} className="bg-amber-500 transition-all" />
            </div>

            {/* Legend */}
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-ui-muted">
                  <span className="h-2.5 w-2.5 rounded-full bg-ui-primary" />
                  Principal &amp; Interest
                </dt>
                <dd className="font-mono font-semibold text-ui-text tabular-nums">
                  ${breakdown.principalAndInterest.toLocaleString()}/mo
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-ui-muted">
                  <span className="h-2.5 w-2.5 rounded-full bg-ui-secondary" />
                  Property Taxes ({propertyTaxRatePercent}%)
                </dt>
                <dd className="font-mono font-semibold text-ui-text tabular-nums">
                  ${breakdown.monthlyTax.toLocaleString()}/mo
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-ui-muted">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Homeowners Insurance
                </dt>
                <dd className="font-mono font-semibold text-ui-text tabular-nums">
                  ${breakdown.monthlyInsurance.toLocaleString()}/mo
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-ui-muted">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  HOA / Building Dues
                </dt>
                <dd className="font-mono font-semibold text-ui-text tabular-nums">
                  ${breakdown.monthlyHoa.toLocaleString()}/mo
                </dd>
              </div>
            </dl>
          </div>

          {onPreQualify && (
            <div className="mt-4 border-t border-ui-line pt-3">
              <Button
                fullWidth
                variant="primary"
                leftIcon={<ShieldCheck className="h-4 w-4" />}
                onClick={() =>
                  onPreQualify({
                    propertyPrice: price,
                    loanAmount: breakdown.loanAmount,
                    monthlyTotal: breakdown.total,
                  })
                }
              >
                Generate Buyer Financing Sheet
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

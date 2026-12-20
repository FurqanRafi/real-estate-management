'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button, type ButtonProps } from './Button';

export interface CopyButtonProps extends Omit<ButtonProps, 'onClick' | 'onCopy'> {
  text: string;
  onCopy?: (success: boolean) => void;
}

export function CopyButton({ text, children = 'Copy', onCopy, ...props }: CopyButtonProps) {
  const [result, setResult] = useState<boolean | null>(null);
  useEffect(() => {
    if (result === null) return;
    const timer = setTimeout(() => setResult(null), 2000);
    return () => clearTimeout(timer);
  }, [result]);
  return (
    <Button
      size="sm"
      variant="outline"
      {...props}
      aria-live="polite"
      leftIcon={result ? <Check size={15} /> : <Copy size={15} />}
      onClick={async () => {
        let success = false;
        try {
          await navigator.clipboard.writeText(text);
          success = true;
        } catch {
          /* Clipboard permissions can be denied by the browser. */
        }
        setResult(success);
        onCopy?.(success);
      }}
    >
      {result === null ? children : result ? 'Copied' : 'Copy failed'}
    </Button>
  );
}

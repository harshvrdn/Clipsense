'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';

interface PricingCardProps {
  name: string;
  price: number;
  description: string;
  features: string[];
  planId?: 'starter' | 'pro';
  isCurrent?: boolean;
  isPopular?: boolean;
}

export function PricingCard({
  name,
  price,
  description,
  features,
  planId,
  isCurrent,
  isPopular,
}: PricingCardProps) {
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    if (!planId) return;
    setLoading(true);
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    setLoading(false);
  };

  return (
    <Card className={`relative ${isPopular ? 'border-amber-500/50 bg-amber-500/5' : ''}`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge>Most Popular</Badge>
        </div>
      )}
      <CardHeader>
        <CardTitle className="text-xl">{name}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <div className="pt-2">
          <span className="text-4xl font-bold text-white">${price}</span>
          {price > 0 && <span className="text-white/40">/month</span>}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {features.map((f) => (
            <li key={f} className="flex gap-2 text-sm text-white/80">
              <Check className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              {f}
            </li>
          ))}
        </ul>

        {isCurrent ? (
          <Button variant="outline" className="w-full" disabled>
            Current Plan
          </Button>
        ) : planId ? (
          <Button
            className="w-full"
            onClick={handleUpgrade}
            disabled={loading}
            variant={isPopular ? 'default' : 'outline'}
          >
            {loading ? 'Redirecting...' : `Upgrade to ${name}`}
          </Button>
        ) : (
          <Button variant="outline" className="w-full" asChild>
            <a href="/">Get Started Free</a>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type MetricCardProps = {
    label: string
    value: string
    description?: string
    testId: string
    tone?: 'default' | 'danger'
}

export function MetricCard({ label, value, description, testId, tone = 'default' }: MetricCardProps) {
    return (
        <Card size="sm" data-testid={testId}>
            <div className="space-y-1 px-4">
                <p className="text-[12px] leading-4 font-medium text-muted-foreground">{label}</p>
                <p
                    className={cn(
                        'text-2xl leading-[30px] font-semibold tracking-[-0.16px] tabular-nums',
                        tone === 'danger' && 'text-destructive'
                    )}
                >
                    {value}
                </p>
                {description ? (
                    <p className="text-xs leading-4 text-muted-foreground text-pretty">
                        {description}
                    </p>
                ) : null}
            </div>
        </Card>
    )
}

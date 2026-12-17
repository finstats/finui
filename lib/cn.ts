// FinUI: class names. `cn('fui-card', href && 'fui-card--link', className)` joins the ones that are there.

export const cn = (...classes: (string | false | null | undefined)[]): string => classes.filter(Boolean).join(' ');

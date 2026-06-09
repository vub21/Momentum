import { cn } from "@/lib/utils";

type ToggleOption<T extends string> = {
  value: T;
  label: string;
};

type ToggleGroupProps<T extends string> = {
  value: T;
  options: ToggleOption<T>[];
  onChange: (value: T) => void;
  className?: string;
};

export function ToggleGroup<T extends string>({ value, options, onChange, className }: ToggleGroupProps<T>) {
  return (
    <div className={cn("grid rounded-md bg-muted p-1", className)} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((option) => (
        <button
          key={option.value}
          className={cn(
            "min-h-9 rounded-sm px-3 text-sm font-semibold text-muted-foreground transition",
            value === option.value && "bg-card text-foreground shadow-sm"
          )}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

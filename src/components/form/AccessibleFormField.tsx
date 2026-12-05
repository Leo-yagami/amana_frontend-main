import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface AccessibleFormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  optionalLabel?: string;
  helperText?: string;
  error?: string | null;
  className?: string;
  children: (props: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid": boolean;
    required?: boolean;
  }) => React.ReactNode;
}

export const AccessibleFormField: React.FC<AccessibleFormFieldProps> = ({
  id,
  label,
  required = false,
  optionalLabel,
  helperText,
  error,
  className,
  children,
}) => {
  const hintId = helperText ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("space-y-1.5 transition-all duration-150", className)}>
      <div className="flex items-center justify-between">
        <Label
          htmlFor={id}
          className="text-sm font-medium text-foreground flex items-center gap-1 cursor-pointer select-none"
        >
          <span>{label}</span>
          {required ? (
            <span
              className="text-destructive font-bold text-base leading-none"
              title="Required field"
              aria-label="required"
            >
              *
            </span>
          ) : optionalLabel ? (
            <span className="text-xs text-muted-foreground font-normal">
              ({optionalLabel})
            </span>
          ) : null}
        </Label>
      </div>

      <div className="relative">
        {children({
          id,
          "aria-describedby": describedBy,
          "aria-invalid": !!error,
          required,
        })}
      </div>

      {helperText && !error && (
        <p id={hintId} className="text-xs text-muted-foreground leading-normal">
          {helperText}
        </p>
      )}

      {/* Reserved container or smooth appearance for error to avoid CLS */}
      <div
        className={cn(
          "min-h-[1.25rem] transition-all duration-200 overflow-hidden",
          error ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1 pointer-events-none select-none h-0 min-h-0"
        )}
      >
        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-destructive flex items-center gap-1 animate-in fade-in-50 duration-150"
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-destructive flex-shrink-0" />
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

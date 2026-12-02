import { Button } from "@repo/ui/components/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@repo/ui/components/field";
import { Input } from "@repo/ui/components/input";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
} from "@repo/ui/components/input-group";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import { createFormHook, createFormHookContexts } from "@tanstack/react-form-start";
import { useState } from "react";

export const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts();

type InputFieldProps = {
  readonly label: string;
  readonly placeholder: string;
  readonly type: string;
  readonly description?: string;
  readonly required?: boolean;
};

export const InputField = ({
  label,
  placeholder,
  type,
  description,
  required,
}: InputFieldProps) => {
  const field = useFieldContext<string>();

  const [error] = field.state.meta.errors;
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name}>
        {label} {required && <span className="text-destructive">*</span>}
      </FieldLabel>

      <Input
        id={field.name}
        name={field.name}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={isInvalid}
        placeholder={placeholder}
        autoComplete="off"
        type={type}
      />

      {description && !error && <FieldDescription>{description}</FieldDescription>}

      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
};

type PasswordFieldProps = {
  readonly label: string;
  readonly placeholder: string;
  readonly description?: string;
  readonly autoComplete?: string;
  readonly action?: React.ReactNode;
  readonly required?: boolean;
};

export const PasswordField = ({
  label,
  placeholder,
  description,
  autoComplete,
  action,
  required,
}: PasswordFieldProps) => {
  const field = useFieldContext<string>();
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [error] = field.state.meta.errors;
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name}>
        {label} {required && <span className="text-destructive">*</span>}
        {action && action}
      </FieldLabel>

      <InputGroup>
        <InputGroupInput
          id={field.name}
          name={field.name}
          value={field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
          aria-invalid={isInvalid}
          placeholder={placeholder}
          autoComplete={autoComplete ?? "new-password"}
          type={showPassword ? "text" : "password"}
        />

        <InputGroupAddon align="inline-end" interactive>
          <InputGroupButton
            aria-label="Toggle password visibility"
            title="Toggle password visibility"
            size="icon-xs"
            onClick={() => {
              setShowPassword(!showPassword);
            }}
          >
            {showPassword ? <IconEyeOff /> : <IconEye />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      {description && !error && <FieldDescription>{description}</FieldDescription>}

      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  );
};

type SubmitButtonProps = {
  readonly label: string;
  readonly loadingLabel?: string;
};

export const SubmitButton = ({ label, loadingLabel }: SubmitButtonProps) => {
  const form = useFormContext();

  return (
    <form.Subscribe selector={(state) => [state.isSubmitting, state.canSubmit]}>
      {([isSubmitting, canSubmit]) => (
        <Button type="submit" disabled={isSubmitting || !canSubmit}>
          {isSubmitting ? (loadingLabel ?? "Submitting...") : label}
        </Button>
      )}
    </form.Subscribe>
  );
};

export const { useAppForm } = createFormHook({
  fieldComponents: {
    InputField,
    PasswordField,
  },
  formComponents: {
    SubmitButton,
  },
  fieldContext,
  formContext,
});

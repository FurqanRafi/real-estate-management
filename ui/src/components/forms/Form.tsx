'use client';

import type { FormHTMLAttributes, ReactElement, ReactNode } from 'react';
import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
  useFieldArray,
  type Control,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
  type PathValue,
  type RegisterOptions,
  type SubmitErrorHandler,
  type SubmitHandler,
  type UseFormReturn,
  type UseFormStateReturn,
} from 'react-hook-form';
import { Input, type InputProps } from './Input';
import { Textarea, type TextareaProps } from './Textarea';
import { Select, type SelectProps } from './Select';
import { MultiSelect, type MultiSelectProps } from './MultiSelect';
import { Checkbox, type CheckboxProps } from './Checkbox';
import { RadioGroup, type RadioGroupProps } from './RadioGroup';
import { Switch, type SwitchProps } from './Switch';
import {
  DatePicker,
  DateRangePicker,
  type DatePickerProps,
  type DateRange,
  type DateRangePickerProps,
} from './DatePicker';
import { DateTimePicker, type DateTimePickerProps } from './DateTimePicker';
import {
  FileUpload,
  type FileUploadProps,
  type UploadedFileItem,
} from './FileUpload';
import { Autocomplete, type AutocompleteProps } from './Autocomplete';
import { RichTextEditor, type RichTextEditorProps } from './RichTextEditor';

export {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
  useFieldArray,
  type Control,
  type FieldPath,
  type FieldValues,
  type RegisterOptions,
  type SubmitErrorHandler,
  type SubmitHandler,
  type UseFormReturn,
};

export interface FormProps<TFieldValues extends FieldValues>
  extends Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'onInvalid'> {
  form: UseFormReturn<TFieldValues>;
  onSubmit: SubmitHandler<TFieldValues>;
  onInvalid?: SubmitErrorHandler<TFieldValues>;
  children: ReactNode;
}

/**
 * Wraps a form in React Hook Form's `<FormProvider>` and wires `handleSubmit`
 * with `noValidate` so custom accessible validation errors render consistently.
 */
export function Form<TFieldValues extends FieldValues>({
  form,
  onSubmit,
  onInvalid,
  children,
  ...props
}: FormProps<TFieldValues>) {
  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit, onInvalid)} {...props}>
        {children}
      </form>
    </FormProvider>
  );
}

export interface FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  control?: Control<TFieldValues>;
  name: TName;
  rules?: RegisterOptions<TFieldValues, TName>;
  defaultValue?: PathValue<TFieldValues, TName>;
  render: (params: {
    field: ControllerRenderProps<TFieldValues, TName>;
    fieldState: ControllerFieldState;
    formState: UseFormStateReturn<TFieldValues>;
  }) => ReactElement;
}

/**
 * Strongly-typed wrapper around React Hook Form's `<Controller>`.
 * If `control` is omitted, it automatically reads from the nearest `<Form>` context.
 */
export function FormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({ control, name, rules, defaultValue, render }: FormFieldProps<TFieldValues, TName>) {
  const ctx = useFormContext<TFieldValues>();
  const resolvedControl = control ?? ctx?.control;

  return (
    <Controller
      control={resolvedControl}
      name={name}
      rules={rules}
      defaultValue={defaultValue}
      render={render}
    />
  );
}

type RHFBaseProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  control?: Control<TFieldValues>;
  name: TName;
  rules?: RegisterOptions<TFieldValues, TName>;
};

/* ---------- RHFInput ---------- */
export type RHFInputProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<InputProps, 'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur'>;

export function RHFInput<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, rules, error, ...rest }: RHFInputProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <Input
          {...rest}
          name={field.name}
          ref={field.ref}
          value={typeof field.value === 'string' || typeof field.value === 'number' ? field.value : ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFTextarea ---------- */
export type RHFTextareaProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<TextareaProps, 'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur'>;

export function RHFTextarea<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, rules, error, ...rest }: RHFTextareaProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <Textarea
          {...rest}
          name={field.name}
          ref={field.ref}
          value={typeof field.value === 'string' ? field.value : ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFSelect ---------- */
export type RHFSelectProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TValue extends string = string,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<SelectProps<TValue>, 'value' | 'defaultValue' | 'onChange'>;

export function RHFSelect<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TValue extends string = string,
>({ control, name, rules, error, ...rest }: RHFSelectProps<TFieldValues, TName, TValue>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <Select<TValue>
          {...rest}
          ref={field.ref}
          value={(field.value ?? null) as TValue | null}
          onChange={(val) => {
            field.onChange(val);
            field.onBlur();
          }}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFMultiSelect ---------- */
export type RHFMultiSelectProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TValue extends string = string,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<MultiSelectProps<TValue>, 'value' | 'defaultValue' | 'onChange'>;

export function RHFMultiSelect<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TValue extends string = string,
>({ control, name, rules, error, ...rest }: RHFMultiSelectProps<TFieldValues, TName, TValue>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <MultiSelect<TValue>
          {...rest}
          ref={field.ref}
          value={Array.isArray(field.value) ? (field.value as TValue[]) : []}
          onChange={(vals) => {
            field.onChange(vals);
            field.onBlur();
          }}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFCheckbox ---------- */
export type RHFCheckboxProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<CheckboxProps, 'name' | 'checked' | 'defaultChecked' | 'onChange' | 'onBlur'>;

export function RHFCheckbox<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, rules, error, ...rest }: RHFCheckboxProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <Checkbox
          {...rest}
          name={field.name}
          ref={field.ref}
          checked={Boolean(field.value)}
          onChange={(e) => field.onChange(e.target.checked)}
          onBlur={field.onBlur}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFRadioGroup ---------- */
export type RHFRadioGroupProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TValue extends string = string,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<RadioGroupProps<TValue>, 'name' | 'value' | 'defaultValue' | 'onChange'>;

export function RHFRadioGroup<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TValue extends string = string,
>({ control, name, rules, error, ...rest }: RHFRadioGroupProps<TFieldValues, TName, TValue>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <RadioGroup<TValue>
          {...rest}
          name={field.name}
          value={field.value as TValue | undefined}
          onChange={(val) => {
            field.onChange(val);
            field.onBlur();
          }}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFSwitch ---------- */
export type RHFSwitchProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<SwitchProps, 'checked' | 'defaultChecked' | 'onCheckedChange'>;

export function RHFSwitch<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, rules, ...rest }: RHFSwitchProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field }) => (
        <Switch
          {...rest}
          ref={field.ref}
          checked={Boolean(field.value)}
          onCheckedChange={(checked) => {
            field.onChange(checked);
            field.onBlur();
          }}
        />
      )}
    />
  );
}

/* ---------- RHFDatePicker ---------- */
export type RHFDatePickerProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<DatePickerProps, 'value' | 'defaultValue' | 'onChange'>;

export function RHFDatePicker<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, rules, error, ...rest }: RHFDatePickerProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <DatePicker
          {...rest}
          ref={field.ref}
          value={(field.value ?? null) as Date | null}
          onChange={(date) => {
            field.onChange(date);
            field.onBlur();
          }}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFDateRangePicker ---------- */
export type RHFDateRangePickerProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<DateRangePickerProps, 'value' | 'defaultValue' | 'onChange'>;

export function RHFDateRangePicker<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, rules, error, ...rest }: RHFDateRangePickerProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <DateRangePicker
          {...rest}
          ref={field.ref}
          value={(field.value ?? { start: null, end: null }) as DateRange}
          onChange={(range) => {
            field.onChange(range);
            field.onBlur();
          }}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFDateTimePicker ---------- */
export type RHFDateTimePickerProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<DateTimePickerProps, 'value' | 'defaultValue' | 'onChange'>;

export function RHFDateTimePicker<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, rules, error, ...rest }: RHFDateTimePickerProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <DateTimePicker
          {...rest}
          ref={field.ref}
          value={(field.value ?? null) as Date | null}
          onChange={(date) => {
            field.onChange(date);
            field.onBlur();
          }}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFFileUpload ---------- */
export type RHFFileUploadProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<FileUploadProps, 'files' | 'defaultFiles' | 'onFilesChange'>;

export function RHFFileUpload<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, rules, error, ...rest }: RHFFileUploadProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <FileUpload
          {...rest}
          ref={field.ref}
          files={Array.isArray(field.value) ? (field.value as UploadedFileItem[]) : []}
          onFilesChange={(nextFiles) => {
            field.onChange(nextFiles);
            field.onBlur();
          }}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFAutocomplete ---------- */
export type RHFAutocompleteProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<AutocompleteProps, 'value' | 'defaultValue' | 'onChange'>;

export function RHFAutocomplete<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, rules, error, ...rest }: RHFAutocompleteProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <Autocomplete
          {...rest}
          ref={field.ref}
          value={typeof field.value === 'string' ? field.value : ''}
          onChange={(val) => {
            field.onChange(val);
            field.onBlur();
          }}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

/* ---------- RHFRichTextEditor ---------- */
export type RHFRichTextEditorProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RHFBaseProps<TFieldValues, TName> &
  Omit<RichTextEditorProps, 'value' | 'defaultValue' | 'onChange'>;

export function RHFRichTextEditor<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, rules, error, ...rest }: RHFRichTextEditorProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <RichTextEditor
          {...rest}
          ref={field.ref}
          value={typeof field.value === 'string' ? field.value : ''}
          onChange={(html) => {
            field.onChange(html);
            field.onBlur();
          }}
          error={error ?? fieldState.error?.message}
        />
      )}
    />
  );
}

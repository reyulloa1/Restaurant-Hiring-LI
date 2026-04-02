import type { RoleQuestion } from "@restaurant-hiring-li/shared";
import { FormField } from "./FormField";

type QuestionRendererProps = {
  question: RoleQuestion;
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

export function QuestionRenderer({ question, value, error, onChange }: QuestionRendererProps) {
  if (question.type === "single-select") {
    return (
      <FormField label={question.label} htmlFor={question.id} error={error}>
        <select
          id={question.id}
          className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Select one</option>
          {question.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FormField>
    );
  }

  return (
    <FormField label={question.label} htmlFor={question.id} error={error} hint={question.helperText}>
      <textarea
        id={question.id}
        rows={4}
        className="w-full border-0 bg-transparent p-0 text-sm leading-6 text-slate-900 outline-none"
        placeholder={question.placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </FormField>
  );
}


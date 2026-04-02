import { FormField } from "./FormField";

type ResumeUploadProps = {
  file: File | null;
  error?: string;
  onChange: (file: File | null) => void;
};

export function ResumeUpload({ file, error, onChange }: ResumeUploadProps) {
  return (
    <FormField label="Resume (optional)" htmlFor="resume" error={error} hint="PDF, DOC, or DOCX up to 8MB">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-700">{file ? file.name : "No file selected"}</p>
          <p className="mt-1 text-xs text-slate-500">Upload if you want us to review your experience faster.</p>
        </div>
        <input
          id="resume"
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-2xl file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-700 sm:w-auto"
          onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        />
      </div>
    </FormField>
  );
}


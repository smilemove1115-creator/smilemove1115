import { EMPLOYMENT_TYPE_OPTIONS, JOB_STATUS_LABELS } from "@/lib/constants";

export type JobFormValues = {
  title?: string;
  companyName?: string;
  employmentType?: string;
  location?: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  description?: string;
  requirements?: string;
  preferredSkills?: string | null;
  status?: string;
};

export function JobForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  defaultValues?: JobFormValues;
  submitLabel: string;
}) {
  const v = defaultValues ?? {};
  return (
    <form action={action} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="求人タイトル" required>
          <input
            name="title"
            required
            defaultValue={v.title}
            placeholder="例: バックエンドエンジニア"
            className="input"
          />
        </Field>
        <Field label="企業名" required>
          <input name="companyName" required defaultValue={v.companyName} className="input" />
        </Field>
        <Field label="雇用形態" required>
          <select name="employmentType" required defaultValue={v.employmentType} className="input">
            <option value="" disabled>
              選択してください
            </option>
            {EMPLOYMENT_TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
        <Field label="勤務地" required>
          <input
            name="location"
            required
            defaultValue={v.location}
            placeholder="例: 東京都（リモート可）"
            className="input"
          />
        </Field>
        <Field label="想定年収（万円・下限）">
          <input
            type="number"
            name="salaryMin"
            min={0}
            defaultValue={v.salaryMin ?? undefined}
            className="input"
          />
        </Field>
        <Field label="想定年収（万円・上限）">
          <input
            type="number"
            name="salaryMax"
            min={0}
            defaultValue={v.salaryMax ?? undefined}
            className="input"
          />
        </Field>
        <Field label="ステータス">
          <select name="status" defaultValue={v.status ?? "open"} className="input">
            {Object.entries(JOB_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="業務内容" required>
        <textarea
          name="description"
          required
          rows={5}
          defaultValue={v.description}
          placeholder="担当していただく業務内容を記載してください"
          className="input"
        />
      </Field>

      <Field label="必須要件" required>
        <textarea
          name="requirements"
          required
          rows={4}
          defaultValue={v.requirements}
          placeholder="必須スキル・経験・資格などを記載してください（マッチングのキーワード抽出に使用されます）"
          className="input"
        />
      </Field>

      <Field label="歓迎要件">
        <textarea
          name="preferredSkills"
          rows={3}
          defaultValue={v.preferredSkills ?? undefined}
          className="input"
        />
      </Field>

      <div>
        <button
          type="submit"
          className="rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

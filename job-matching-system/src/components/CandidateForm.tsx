import { EMPLOYMENT_TYPE_OPTIONS } from "@/lib/constants";

export type CandidateFormValues = {
  name?: string;
  email?: string | null;
  phone?: string | null;
  currentCompany?: string | null;
  desiredPosition?: string | null;
  desiredEmploymentType?: string | null;
  desiredLocation?: string | null;
  desiredSalaryMin?: number | null;
  desiredSalaryMax?: number | null;
  yearsOfExperience?: number | null;
  summary?: string | null;
};

export function CandidateForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  defaultValues?: CandidateFormValues;
  submitLabel: string;
}) {
  const v = defaultValues ?? {};
  return (
    <form action={action} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="氏名" required>
          <input name="name" required defaultValue={v.name} className="input" />
        </Field>
        <Field label="メールアドレス">
          <input type="email" name="email" defaultValue={v.email ?? undefined} className="input" />
        </Field>
        <Field label="電話番号">
          <input name="phone" defaultValue={v.phone ?? undefined} className="input" />
        </Field>
        <Field label="現職">
          <input
            name="currentCompany"
            defaultValue={v.currentCompany ?? undefined}
            className="input"
          />
        </Field>
        <Field label="経験年数">
          <input
            type="number"
            name="yearsOfExperience"
            min={0}
            defaultValue={v.yearsOfExperience ?? undefined}
            className="input"
          />
        </Field>
        <Field label="希望職種">
          <input
            name="desiredPosition"
            defaultValue={v.desiredPosition ?? undefined}
            placeholder="例: バックエンドエンジニア"
            className="input"
          />
        </Field>
        <Field label="希望雇用形態">
          <select
            name="desiredEmploymentType"
            defaultValue={v.desiredEmploymentType ?? ""}
            className="input"
          >
            <option value="">指定なし</option>
            {EMPLOYMENT_TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
        <Field label="希望勤務地">
          <input
            name="desiredLocation"
            defaultValue={v.desiredLocation ?? undefined}
            placeholder="例: 東京都 または リモート"
            className="input"
          />
        </Field>
        <Field label="希望年収（万円・下限）">
          <input
            type="number"
            name="desiredSalaryMin"
            min={0}
            defaultValue={v.desiredSalaryMin ?? undefined}
            className="input"
          />
        </Field>
        <Field label="希望年収（万円・上限）">
          <input
            type="number"
            name="desiredSalaryMax"
            min={0}
            defaultValue={v.desiredSalaryMax ?? undefined}
            className="input"
          />
        </Field>
      </div>

      <Field label="自己PR・備考">
        <textarea
          name="summary"
          rows={5}
          defaultValue={v.summary ?? undefined}
          placeholder="スキル・経験・アピールポイントなど（マッチングのキーワード抽出に使用されます）"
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

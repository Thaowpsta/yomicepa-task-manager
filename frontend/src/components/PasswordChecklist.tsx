import { getPasswordRules } from "../utils/passwordValidation";

interface PasswordChecklistProps {
  password: string;
  visible: boolean;
}

export const PasswordChecklist = ({ password, visible }: PasswordChecklistProps) => {
  if (!visible) return null;
  const rules = getPasswordRules(password);

  return (
    <ul className="mt-3 grid gap-1.5 text-xs sm:grid-cols-2" aria-label="Password requirements">
      {rules.map((rule) => (
        <li key={rule.id} className={rule.isValid ? "text-moss" : "text-red-600"}>
          <span aria-hidden="true" className="mr-1.5">{rule.isValid ? "✓" : "○"}</span>
          {rule.label}
        </li>
      ))}
    </ul>
  );
};
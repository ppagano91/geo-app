import { EyeIcon, EyeOffIcon } from "./Icons";

type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  className?: string;
};

export default function Toggle({
  checked,
  onChange,
  label,
  className,
}: ToggleProps) {
  return (
    <button
      type="button"
      className={`toggle ${checked ? "checked" : ""} ${className ?? ""}`.trim()}
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
    >
      <span className="toggle-track">
        <span className="toggle-thumb" />
      </span>
      <span className="toggle-icon">
        {checked ? <EyeIcon size={14} /> : <EyeOffIcon size={14} />}
      </span>
    </button>
  );
}

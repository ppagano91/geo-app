import type { ReactNode } from "react";

type IconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
};

function SvgIcon({
  size = 18,
  strokeWidth = 1.9,
  className,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function ModelIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 3 4 7l8 4 8-4-8-4Z" />
      <path d="M4 7v10l8 4 8-4V7" />
      <path d="M12 11v10" />
    </SvgIcon>
  );
}

export function PointIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 4v2" />
      <path d="M12 18v2" />
      <path d="M4 12h2" />
      <path d="M18 12h2" />
    </SvgIcon>
  );
}

export function LineIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="6" cy="17" r="2" />
      <circle cx="18" cy="7" r="2" />
      <path d="M7.5 15.5 16.5 8.5" />
    </SvgIcon>
  );
}

export function PolygonIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M6 6h.01" />
      <path d="M18 7h.01" />
      <path d="M16 18h.01" />
      <path d="M7 16h.01" />
      <path d="M6 6 18 7 16 18 7 16Z" />
    </SvgIcon>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M4 7h16" />
      <path d="M9 7V4h6v3" />
      <path d="M7 7l1 12h8l1-12" />
      <path d="M10 11v5" />
      <path d="M14 11v5" />
    </SvgIcon>
  );
}

export function ClearIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M5 5l14 14" />
      <path d="M4 19h11" />
      <path d="m15 5 4 4" />
      <path d="M6 5h6l5 5-6 6H4V7l2-2Z" />
    </SvgIcon>
  );
}

export function LayersIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 3 3 8l9 5 9-5-9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </SvgIcon>
  );
}

export function PrecisionIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 3" />
      <path d="M12 4v1" />
      <path d="M20 12h-1" />
    </SvgIcon>
  );
}

export function ProjectIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M4 6a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Z" />
      <path d="M9 13h6" />
      <path d="M12 10v6" />
    </SvgIcon>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </SvgIcon>
  );
}

export function EyeOffIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M3 3 21 21" />
      <path d="M10.6 6.2A11.4 11.4 0 0 1 12 6c6.5 0 10 6 10 6a18.7 18.7 0 0 1-4 4.6" />
      <path d="M6.5 6.8C3.8 8.5 2 12 2 12a18.1 18.1 0 0 0 6.7 5.4" />
      <path d="M9.9 9.9A3 3 0 1 0 14.1 14.1" />
    </SvgIcon>
  );
}

export function EditIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M4 20h4l10-10-4-4L4 16v4Z" />
      <path d="m12 6 4 4" />
    </SvgIcon>
  );
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="m12 5-5 5" />
      <path d="m12 5 5 5" />
      <path d="M12 5v14" />
    </SvgIcon>
  );
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="m12 19-5-5" />
      <path d="m12 19 5-5" />
      <path d="M12 5v14" />
    </SvgIcon>
  );
}

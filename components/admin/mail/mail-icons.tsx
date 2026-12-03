import type { ReactNode, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function MailSvg({ size = 18, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

const stroke = {
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Gmail-style ↩ reply */
export function IconReply(props: IconProps) {
  return (
    <MailSvg {...props}>
      <path d="M9 15 3 9m0 0 6-6M3 9h10a5 5 0 0 1 0 10H9" {...stroke} />
    </MailSvg>
  );
}

/** Gmail-style ↪ forward */
export function IconForward(props: IconProps) {
  return (
    <MailSvg {...props}>
      <path d="M15 15 21 9m0 0-6-6M21 9H11a5 5 0 0 0 0 10h2" {...stroke} />
    </MailSvg>
  );
}

export function IconChevronBack(props: IconProps) {
  return (
    <MailSvg {...props}>
      <path d="M14 6 8 12l6 6" {...stroke} />
    </MailSvg>
  );
}

export function IconPaperclip(props: IconProps) {
  return (
    <MailSvg size={props.size ?? 20} {...props}>
      <path
        d="M16.5 8.5V15a4 4 0 0 1-8 0V8a3 3 0 0 1 6 0v7a2 2 0 0 1-4 0V9"
        {...stroke}
      />
    </MailSvg>
  );
}

/** iCloud-style send (arrow up) */
export function IconSend(props: IconProps) {
  return (
    <MailSvg size={props.size ?? 20} {...props}>
      <path d="M12 19V5M12 5 7.5 9.5M12 5l4.5 2.5" {...stroke} strokeWidth={2} />
    </MailSvg>
  );
}

export function IconClose(props: IconProps) {
  return (
    <MailSvg size={props.size ?? 16} {...props}>
      <path d="M6 6 18 18M18 6 6 18" {...stroke} />
    </MailSvg>
  );
}

export function IconUndo(props: IconProps) {
  return (
    <MailSvg size={props.size ?? 18} {...props}>
      <path d="M8 10H14a3 3 0 1 0 0-6h-1" {...stroke} />
      <path d="M10 5 7 8l3 3" {...stroke} />
    </MailSvg>
  );
}

export function IconRedo(props: IconProps) {
  return (
    <MailSvg size={props.size ?? 18} {...props}>
      <path d="M16 10H10a3 3 0 1 1 0-6h1" {...stroke} />
      <path d="M14 5l3 3-3 3" {...stroke} />
    </MailSvg>
  );
}

export function IconMoreHorizontal(props: IconProps) {
  return (
    <MailSvg size={props.size ?? 20} {...props}>
      <circle cx="6" cy="12" r="1.35" fill="currentColor" />
      <circle cx="12" cy="12" r="1.35" fill="currentColor" />
      <circle cx="18" cy="12" r="1.35" fill="currentColor" />
    </MailSvg>
  );
}

export function IconComposeExpand({ expanded, size = 18, ...rest }: IconProps & { expanded?: boolean }) {
  return (
    <MailSvg size={size} {...rest}>
      {expanded ? (
        <path d="M9 9h6v6M15 9v6h-6" {...stroke} />
      ) : (
        <path d="M6 14h4V6h8v8h-4v4H6v-4z" {...stroke} />
      )}
    </MailSvg>
  );
}

export function IconRefresh(props: IconProps) {
  return (
    <MailSvg size={props.size ?? 20} {...props}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6" {...stroke} />
      <path d="M20 4v6h-6" {...stroke} />
    </MailSvg>
  );
}
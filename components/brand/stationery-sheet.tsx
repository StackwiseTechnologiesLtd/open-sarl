import type { ReactNode } from "react";
import { Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { letterArt } from "@/lib/brand-export";
import { correspondence, stationeryFooterItems } from "@/lib/brand-guide";

const lucideFootProps = { "aria-hidden": true, strokeWidth: 1.75 } as const;

export function PinIcon() {
  return <MapPin {...lucideFootProps} />;
}

export function MailIcon() {
  return <Mail {...lucideFootProps} />;
}

export function PhoneIcon() {
  return <Phone {...lucideFootProps} />;
}

const footerIcons: LucideIcon[] = [MapPin, Phone, Mail];

export function StationerySheet({
  children,
  navyField = false,
  dense = true,
  a4Frame = false,
  className = "",
}: {
  children?: ReactNode;
  navyField?: boolean;
  dense?: boolean;
  a4Frame?: boolean;
  className?: string;
}) {
  const sheetClass = [
    "stat-sheet",
    dense ? "is-dense" : "",
    navyField ? "is-field-navy" : "",
    a4Frame ? "doc-sheet" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={sheetClass}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="stat-top-strip" src={letterArt.topStrip} alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="stat-bg-icon" src={letterArt.background} alt="" />
      <header className="stat-head">
        <div className="stat-logo">
          <Logo
            variant="full"
            unbounded
            tone={navyField ? "light" : "brand"}
            className="cover-logo-img"
          />
        </div>
        <p className="stat-url">{correspondence.site}</p>
      </header>
      <div className="stat-main">{children}</div>
      <footer className="stat-foot">
        <div className="stat-foot-inner">
          {stationeryFooterItems().map((label, index) => {
            const Icon = footerIcons[index];
            return (
              <span key={label} className="stat-foot-item">
                <Icon {...lucideFootProps} />
                <span>{label}</span>
              </span>
            );
          })}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="stat-foot-strip" src={letterArt.bottomStrip} alt="" />
      </footer>
    </article>
  );
}
import Link from "next/link";
import Icon from "./Icon";

type Action = { label: string; href?: string; onClick?: () => void; primary?: boolean };

export default function StatusScreen({ icon, title, text, actions = [], spinner = false }: {
  icon: string; title: string; text: string; actions?: Action[]; spinner?: boolean;
}) {
  const cls = (primary?: boolean) =>
    `inline-flex items-center justify-center px-space-xl py-3 rounded-full font-label-lg text-label-lg transition-all ${primary ? "bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary" : "bg-surface-container-high text-on-surface hover:bg-surface-bright"}`;
  return (
    <section className="relative min-h-[70vh] flex items-center justify-center px-6 py-20 overflow-hidden" role={spinner ? "status" : "alert"}>
      <div className="absolute inset-0 glow-purple pointer-events-none" />
      <div className="relative max-w-md text-center flex flex-col items-center gap-5">
        <div className="w-20 h-20 rounded-full bg-surface-container-high flex items-center justify-center">
          {spinner
            ? <span className="w-9 h-9 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
            : <Icon name={icon} className="text-primary text-[36px]" />}
        </div>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface">{title}</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">{text}</p>
        {actions.length > 0 && (
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {actions.map((a) =>
              a.href ? <Link key={a.label} href={a.href} className={cls(a.primary)}>{a.label}</Link>
                : <button key={a.label} type="button" onClick={a.onClick} className={cls(a.primary)}>{a.label}</button>)}
          </div>
        )}
      </div>
    </section>
  );
}

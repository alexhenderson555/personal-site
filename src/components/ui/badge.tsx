interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "accent";
}

export const Badge = ({ children, variant = "default" }: BadgeProps) => {
  const styles = {
    default: "bg-black/5 dark:bg-white/5 text-text-muted border-border",
    accent: "bg-accent/10 text-accent border-accent/20",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-mono rounded-md border ${styles[variant]}`}
    >
      {children}
    </span>
  );
};

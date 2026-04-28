import Link from "next/link";

interface LogoProps {
  variant?: "default" | "light";
  size?: "sm" | "default";
}

export function Logo({ variant = "default", size = "default" }: LogoProps) {
  const isLight = variant === "light";
  const isSm = size === "sm";

  return (
    <Link href="/" className="flex items-center gap-2.5 group">
      <div
        className={`flex items-center justify-center rounded-lg font-bold transition-colors ${
          isSm
            ? "w-8 h-8 text-sm"
            : "w-10 h-10 text-base"
        } ${
          isLight
            ? "bg-white/10 text-white"
            : "bg-indigo-600 text-white"
        }`}
      >
        PC
      </div>
      <span
        className={`font-bold tracking-tight ${
          isSm ? "text-sm" : "text-xl"
        } ${
          isLight ? "text-white" : "text-gray-900"
        }`}
      >
        Pocket CRM
      </span>
    </Link>
  );
}

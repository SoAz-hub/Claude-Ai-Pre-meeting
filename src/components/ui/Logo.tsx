import Image from "next/image";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <Image src="/logo.png" alt="" width={36} height={36} priority className="size-9 rounded-full shadow-sm ring-1 ring-navy/10" />
      <span className="text-sm font-semibold tracking-tight text-navy">Claude Smart Circle</span>
    </div>
  );
}

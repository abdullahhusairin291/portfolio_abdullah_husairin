// "01 About": the section number sits on the same red voxel the nav uses for the current section.
export function SectionLabel({ index, children }: { index: number; children: string }) {
  return (
    <p className="flex items-center gap-3 font-mono text-sm text-muted">
      <span aria-hidden="true" className="voxel text-signal" />
      <span>{String(index).padStart(2, "0")}</span>
      <span className="h-px w-10 bg-line" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

import { oykClass } from "@/utils";

type BreakpointType = "sm" | "md" | "lg" | "xl" | "xxl";
type SizeType =
  | number
  | ({ xs?: number } & Partial<Record<BreakpointType, number>>);

interface OykGridProps {
  children: React.ReactNode;
  nop?: boolean;
}

interface OykGridRowProps {
  children: React.ReactNode;
  nop?: boolean;
  nopb?: boolean;
}

interface OykGridColProps {
  children: React.ReactNode;
  size?: SizeType;
  flex?: "horizontal" | "vertical";
  justify?: "start" | "center" | "end";
  wrap?: boolean;
}

function buildClasses(prefix: string, value?: SizeType): string[] {
  if (value === undefined) return [];
  if (typeof value === "number") return [`${prefix}--${value}`];

  const classes: string[] = [];
  if (value.xs !== undefined) classes.push(`${prefix}--${value.xs}`);
  (["sm", "md", "lg", "xl", "xxl"] as BreakpointType[]).forEach((bp) => {
    const v = value[bp as BreakpointType];
    if (v !== undefined) classes.push(`${prefix}--${bp}-${v}`);
  });
  return classes;
}

function OykGridRow({ children, nop, nopb }: OykGridRowProps) {
  return (
    <div className={oykClass("oyk-grid-row", nop && "oyk-grid-row-nop", nopb && "oyk-grid-row-nopb")}>
      {children}
    </div>
  );
}

function OykGridCol({ children, size = 24, flex, justify, wrap = false }: OykGridColProps) {
  return (
    <div
      className={oykClass(
        "oyk-grid-col",
        ...buildClasses("oyk-grid-col-size", size),
        flex && `oyk-grid-col-flex--${flex}`,
        justify && `oyk-grid-col-justify--${justify}`,
        wrap && "oyk-grid-col-wrap",
      )}
    >
      {children}
    </div>
  );
}

const OykGrid = Object.assign(
  function OykGrid({ children, nop }: OykGridProps) {
    return <div className={oykClass("oyk-grid", nop && "oyk-grid-nop")}>{children}</div>;
  },
  {
    Row: OykGridRow,
    Col: OykGridCol,
  },
);

export default OykGrid;

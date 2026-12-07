import type { CSSProperties, ReactNode } from "react";
import { oykClass } from "@/utils";

type Justify = "start" | "center" | "end";

type TableProps = {
  size?: "sm" | "md" | "lg";
  children: ReactNode;
};

type TableCellProps = {
  children?: ReactNode;
  label?: ReactNode;
  justify?: Justify;
  colspan?: number;
  divider?: boolean;
};

type TableColumn = ReactNode | TableCellProps;

type TableJustifyProps = {
  justify?: Justify;
  justifyFirst?: Justify;
};

type TableRowProps = TableJustifyProps & {
  children?: ReactNode;
  cols?: readonly TableColumn[];
};

type TableBodyProps = TableJustifyProps & {
  children: ReactNode;
};

function isCellProps(column: TableColumn): column is TableCellProps {
  return typeof column === "object" && column !== null && (
    "children" in column ||
    "label" in column ||
    "justify" in column ||
    (Object.getPrototypeOf(column) === Object.prototype && Reflect.ownKeys(column).length === 0)
  );
}

function justifyStyle({ justify, justifyFirst }: TableJustifyProps) {
  if (!justify && !justifyFirst) return undefined;

  return {
    ...(justify && { "--oyk-table-justify": justify }),
    ...(justifyFirst && { "--oyk-table-justify-first": justifyFirst }),
  } as CSSProperties;
}

function renderCell(
  { children, label, justify, colspan, divider }: TableCellProps,
  Tag: "td" | "th" = "td",
  index?: number,
) {
  const className = Tag === "th" ? "oyk-table-head-cell" : "oyk-table-row-cell";

  return (
    <Tag key={index} className={className} scope={Tag === "th" ? "col" : undefined} colSpan={colspan}>
      <div
        className={oykClass(`${className}-content`, divider && `${className}-divider`)}
        style={justify ? { justifyContent: justify } : undefined}
      >
        {children ?? label}
      </div>
    </Tag>
  );
}

function renderColumns(cols: TableRowProps["cols"], tag: "td" | "th") {
  return cols?.map((column, index) =>
    renderCell(isCellProps(column) ? column : { label: column }, tag, index),
  );
}

function OykTableHead({ children, cols, justify, justifyFirst }: TableRowProps) {
  return (
    <thead className="oyk-table-head">
      <tr className="oyk-table-head-row" style={justifyStyle({ justify, justifyFirst })}>
        {renderColumns(cols, "th")}
        {children}
      </tr>
    </thead>
  );
}

function OykTableBody({ children, justify, justifyFirst }: TableBodyProps) {
  return (
    <tbody className="oyk-table-body" style={justifyStyle({ justify, justifyFirst })}>
      {children}
    </tbody>
  );
}

function OykTableRow({ children, cols, justify, justifyFirst }: TableRowProps) {
  return (
    <tr className="oyk-table-row" style={justifyStyle({ justify, justifyFirst })}>
      {renderColumns(cols, "td")}
      {children}
    </tr>
  );
}

function OykTableCell(props: TableCellProps) {
  return renderCell(props);
}

const OykTable = Object.assign(
  function OykTable({ size = "md", children }: TableProps) {
    return <table className={`oyk-table oyk-table-size--${size}`}>{children}</table>;
  },
  {
    Head: OykTableHead,
    Body: OykTableBody,
    Row: OykTableRow,
    Cell: OykTableCell,
  },
);

export default OykTable;
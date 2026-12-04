import { oykClass } from "@/utils";

type TypeTableProps = {
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
};

type OykTableHeadProps = {
  children: React.ReactNode;
};

type OykTableBodyProps = {
  children: React.ReactNode;
};

type OykTableCellProps = {
  children: React.ReactNode;
};

function OykTableHead({ children }: OykTableHeadProps) {
  return (
    <thead className="oyk-table-head"><tr className="oyk-table-head-row">{children}</tr></thead>
  );
};

function OykTableBody({ children }: OykTableBodyProps) {
  return (
    <tbody className="oyk-table-body">{children}</tbody>
  );
};

function OykTableCell({ children }: OykTableCellProps) {
  return (
    <td className="oyk-table-row-cell">
      <div className="oyk-table-row-cell-content">{children}</div>
    </td>
  );
};

const OykTable = Object.assign(
  function OykTable({ size = "md", children }: OykTableProps) {
    return (
      <table className={oykClass("oyk-table", `oyk-table-size--${size}`)}>
        {children}
      </table>
    );
  },
  {
    Head: OykTableHead,
    Body: OykTableBody,
    Cell: OykTableCell,
  },
);

export default OykTable;

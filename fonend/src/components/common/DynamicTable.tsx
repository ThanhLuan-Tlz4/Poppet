import { useState } from "react";

export type Column<T> = {
  key: keyof T;
  label: string;
  sortable?: boolean;
  hidden?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
};

type Actions<T> = {
  view?: (row: T) => void;
  edit?: (row: T) => void;
  delete?: (row: T) => void;
};

type Props<T> = {
  columns: Column<T>[];
  data: T[];
  actions?: Actions<T>;

  pagination?: boolean;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;

  canView?: boolean;
};

export default function DynamicTable<T extends Record<string, any>>({
  columns,
  data,
  actions,
  pagination = false,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  canView = false,
}: Props<T>) {
  const [sortKey, setSortKey] = useState<keyof T | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const handleSort = (key: keyof T) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortKey) return 0;

    const valA = a[sortKey];
    const valB = b[sortKey];

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const visibleColumns = columns.filter((col) => !col.hidden);
  const hasActions =
    actions && (actions.view || actions.edit || actions.delete);

  return (
    <div className="flex flex-col min-h-[500px] rounded-2xl shadow-lg border border-gray-200 bg-white p-4">
      
      {/* TABLE */}
      <div className="flex-1 overflow-x-auto">
        <table className="min-w-full text-center">
          {/* HEADER */}
          <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider">
            <tr>
              {visibleColumns.map((col, index) => (
                <th
                  key={index}
                  onClick={() => col.sortable && handleSort(col.key)}
                  className={`px-6 py-4 font-semibold text-center ${
                    col.sortable ? "cursor-pointer hover:bg-gray-100" : ""
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      <span className="text-gray-400 text-xs">
                        {sortOrder === "asc" ? "▲" : "▼"}
                      </span>
                    )}
                  </div>
                </th>
              ))}

              {hasActions && (
                <th className="px-6 py-4 font-semibold text-center">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          {/* BODY */}
          <tbody className="text-sm text-gray-700">
            {sortedData.length > 0 ? (
              sortedData.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className={`border-t hover:bg-gray-50 transition align-middle ${
                    canView ? "cursor-pointer hover:bg-gray-100" : ""
                  }`}
                  onClick={() => {
                    if (!canView) return;
                    actions?.view?.(row);
                  }}
                >
                  {visibleColumns.map((col, colIndex) => {
                    const value = row[col.key];

                    return (
                      <td
                        key={colIndex}
                        className="px-6 py-4 text-center align-middle"
                      >
                        {col.render ? (
                          col.render(value, row)
                        ) : col.key === "avatar_url" ? (
                          <img
                            src={value}
                            className="mx-auto w-10 h-10 object-cover rounded-full"
                          />
                        ) : (
                          value
                        )}
                      </td>
                    );
                  })}

                  {hasActions && (
                    <td className="px-6 py-4">
                      <div className="flex gap-2 justify-center">
                        {actions?.edit && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              actions.edit!(row);
                            }}
                            className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs"
                          >
                            Edit
                          </button>
                        )}

                        {actions?.delete && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm("Are you sure?")) {
                                actions.delete!(row);
                              }
                            }}
                            className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={visibleColumns.length + (hasActions ? 1 : 0)}
                  className="text-center py-12 text-gray-400"
                >
                  No data found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {pagination && (
        <div className="flex justify-center items-center gap-2 mt-4 pt-4 border-t">
          <button
            onClick={() => onPageChange?.(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => onPageChange?.(i + 1)}
              className={`px-3 py-1 rounded ${
                currentPage === i + 1
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200"
              }`}
            >
              {i + 1}
            </button>
          ))}

          <button
            onClick={() => onPageChange?.(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
export type Column<T> = {
  key: keyof T;
  label: string;
  width?: string;
  sortable?: boolean;
  hidden?: boolean;

  render?: (value: any, row: T) => React.ReactNode;

  detailRender?: (value: any, row: T) => React.ReactNode;
};

type Props<T> = {
  data: T | null;
  columns: Column<T>[];
};

export default function DynamicDetail<T extends Record<string, any>>({
  data,
  columns,
}: Props<T>) {
  if (!data) return null;

  const visibleColumns = columns.filter((c) => !c.hidden);

  return (
    <div className="grid grid-cols-2 gap-4">
      {visibleColumns.map((col, i) => {
        const value = data[col.key];

        return (
          <div key={i}>
            <p className="text-gray-500 text-sm">{col.label}</p>

            <div className="font-medium break-words">
              {col.detailRender
                ? col.detailRender(value, data)
                : col.render
                ? col.render(value, data)
                : col.key === "avatar_url"
                ? (
                  <img
                    src={value}
                    className="w-20 h-20 rounded-full mt-2"
                  />
                )
                : col.key === "is_active"
                ? value
                  ? "Active"
                  : "Inactive"
                : String(value)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
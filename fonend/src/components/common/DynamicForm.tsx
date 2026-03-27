import React from "react";

type FieldType =
  | "text"
  | "number"
  | "select"
  | "media"
  | "password"
  | "email"
  | "textarea";

interface Field {
  name: string;
  label: string;
  type: FieldType;
  options?: { label: string; value: string }[];
  multiple?: boolean;
  max?: number;
  step?: number;
}

interface Props {
  fields: Field[];
  values: any;
  onChange: (name: string, value: any) => void;
}

const DynamicForm: React.FC<Props> = ({ fields, values, onChange }) => {
  const renderMedia = (field: Field) => {
    const value = values[field.name];
    const list = Array.isArray(value) ? value : value ? [value] : [];

    return (
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">{field.label}</label>

        <input
          type="file"
          multiple={field.multiple}
          accept="image/*,video/*"
          onChange={(e) => {
            const files = Array.from(e.target.files || []);

            if (field.multiple) {
              // 👉 THAY THẾ toàn bộ ảnh cũ
              const limited = field.max ? files.slice(0, field.max) : files;
              onChange(field.name, limited);
            } else {
              onChange(field.name, files[0] || null);
            }
          }}
          className="border p-2 rounded-lg"
        />

        <div className="flex flex-wrap gap-3">
          {list.map((file: any, index: number) => {
            const url =
              typeof file === "string" ? file : URL.createObjectURL(file);

            const isVideo =
              typeof file === "string"
                ? file.endsWith(".mp4") || file.includes("video")
                : file.type?.startsWith("video");

            return (
              <div key={index} className="relative">
                {isVideo ? (
                  <video
                    src={url}
                    className="w-24 h-24 object-cover rounded-lg border"
                    controls
                  />
                ) : (
                  <img
                    src={url}
                    className="w-24 h-24 object-cover rounded-lg border"
                  />
                )}

                <button
                  onClick={() => {
                    const newArr = [...list];
                    newArr.splice(index, 1);

                    onChange(field.name, field.multiple ? newArr : null);
                  }}
                  className="absolute -top-2 -left-2 bg-red-500 text-white w-5 h-5 rounded-full text-xs flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {fields.map((field) => {
        switch (field.type) {
          case "text":
          case "number":
            return (
              <div key={field.name} className="flex flex-col gap-1">
                <label className="text-sm font-medium">{field.label}</label>
                <input
                  type={field.type}
                  value={values[field.name] || ""}
                  min={0}
                  step={field.step}
                  onChange={(e) =>
                    onChange(
                      field.name,
                      field.type === "number"
                        ? Number(e.target.value)
                        : e.target.value,
                    )
                  }
                  className="border p-2 rounded-lg"
                />
              </div>
            );
          case "password":
            return (
              <div key={field.name} className="flex flex-col gap-1">
                <label className="text-sm font-medium">{field.label}</label>
                <input
                  type="password"
                  value={values[field.name] || ""}
                  onChange={(e) => onChange(field.name, e.target.value)}
                  className="border p-2 rounded-lg"
                />
              </div>
            );
          case "email":
            return (
              <div key={field.name} className="flex flex-col gap-1">
                <label className="text-sm font-medium">{field.label}</label>
                <input
                  type="email"
                  value={values[field.name] || ""}
                  onChange={(e) => onChange(field.name, e.target.value)}
                  className="border p-2 rounded-lg"
                />
              </div>
            );
          case "select":
            return (
              <div key={field.name} className="flex flex-col gap-1">
                <label className="text-sm font-medium">{field.label}</label>
                <select
                  value={values[field.name] || ""}
                  onChange={(e) => {onChange(field.name, e.target.value); console.log("on change " , field.name, "asdasf", e.target.value)}}
                  className="border p-2 rounded-lg"
                >
                  <option value="">Select {field.label}</option>
                  {field.options?.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          case "textarea":
            return (
              <div key={field.name} className="flex flex-col gap-1">
                <label className="text-sm font-medium">{field.label}</label>
                <textarea
                  value={values[field.name] || ""}
                  onChange={(e) => onChange(field.name, e.target.value)}
                  className="border p-2 rounded-lg min-h-[100px] resize-y"
                  placeholder={`Enter ${field.label}`}
                />
              </div>
            );
          case "media":
            return <div key={field.name}>{renderMedia(field)}</div>;

          default:
            return null;
        }
      })}
    </div>
  );
};

export default DynamicForm;

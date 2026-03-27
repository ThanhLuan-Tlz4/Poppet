import DynamicForm from "./DynamicForm";

interface Props {
  title: string;
  fields: any[];
  values: any;
  onChange: (name: string, value: any) => void;
  onSubmit: () => void;
  onClose: () => void;
}

const FormPopup = ({
  title,
  fields,
  values,
  onChange,
  onSubmit,
  onClose,
}: Props) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center overflow-y-auto">
      <div className="bg-white p-5 rounded-2xl overflow-hidden w-[500px] max-h-[90vh] flex flex-col gap-4">
        <h2 className="text-lg font-bold">{title}</h2>

        <div className="overflow-y-auto">
          <DynamicForm fields={fields} values={values} onChange={onChange} />
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg hover:bg-gray-400 active:bg-gray-500"
          >
            Cancel
          </button>

          <button
            onClick={onSubmit}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 active:bg-blue-400"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default FormPopup;

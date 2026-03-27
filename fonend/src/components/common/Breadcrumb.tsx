import { Link } from "react-router-dom";

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

const Breadcrumb = ({ items }: BreadcrumbProps) => {
  return (
    <div className="text-sm text-gray-500 mb-4">
      {items.map((item, index) => (
        <span key={index}>
          {item.path ? (
            <Link
              to={item.path}
              className="hover:text-blue-500"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-gray-800 font-medium">
              {item.label}
            </span>
          )}

          {index < items.length - 1 && (
            <span className="mx-2">›</span>
          )}
        </span>
      ))}
    </div>
  );
};

export default Breadcrumb;
import { useState } from "react"
import { Proportions, Table, User, Clipboard, Package, ChevronDown, Box, Cat, ClipboardTypeIcon, TagIcon } from "lucide-react"
import { Link } from "react-router-dom"

const AdminSlideBar = () => {

  const [openMenu, setOpenMenu] = useState<number | null>(null)

  const toggleMenu = (id: number) => {
    setOpenMenu(openMenu === id ? null : id)
  }

  const content = [
    {
      id: 1,
      name: "Dashboard",
      icon: <Proportions size={18} />,
      link: "/admin"
    },
    {
      id: 2,
      name: "Table",
      icon: <Table size={18} />,
      children: [
        {
          id: 1,
          name: "Users",
          icon: <User size={16} />,
          link: "/admin/users"
        },
        {
          id: 2,
          name: "Categories",
          icon: <Clipboard size={16} />,
          link: "/admin/categories"
        },
        {
          id: 3,
          name: "Pet-types",
          icon: <Cat size={16} />,
          link: "/admin/pet-types"
        },
        {
          id: 4,
          name: "Items",
          icon: <Box size={16} />,
          link: "/admin/items"
        },
        {
          id: 5,
          name: "Pets",
          icon: <Cat size={16} />,
          link: "/admin/pets"
        },
        {
          id: 6,
          name: "Item categories",
          icon: <ClipboardTypeIcon size={16} />,
          link: "/admin/item_categories"
        },
        {
          id: 7,
          name: "Brands",
          icon: <TagIcon size={16} />,
          link: "/admin/brands"
        }
      ]
    },
    {
      id: 3,
      name: "Admin Profile",
      icon: <User size={18} />,
      link: "/admin/profile"
    },
    {
      id: 4,
      name: "Duyệt đơn Order",
      icon: <Package size={18} />,
      link: "/admin/orders"
    }
  ]

  return (
    <aside className="w-64 h-full bg-gray-800 text-white">

      <nav className="flex flex-col p-2">

        {content.map((item) => (

          <div key={item.id}>

            {item.children ? (
              <button
                onClick={() => toggleMenu(item.id)}
                className="w-full flex items-center justify-between p-3 rounded hover:bg-gray-700 transition"
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.name}</span>
                </div>

                <ChevronDown
                  size={16}
                  className={`transition ${openMenu === item.id ? "rotate-180" : ""}`}
                />
              </button>

            ) : (
              <Link
                to={item.link}
                className="flex items-center gap-3 p-3 rounded hover:bg-gray-700 transition"
              >
                {item.icon}
                {item.name}
              </Link>
            )}

            {item.children && openMenu === item.id && (
              <div className="ml-6 mt-1 flex flex-col">

                {item.children.map((child) => (
                  <Link
                    key={child.id}
                    to={child.link || "#"}
                    className="flex items-center gap-2 p-2 rounded hover:bg-gray-700 text-sm"
                  >
                    {child.icon}
                    {child.name}
                  </Link>
                ))}

              </div>
            )}

          </div>

        ))}

      </nav>

    </aside>
  )
}

export default AdminSlideBar
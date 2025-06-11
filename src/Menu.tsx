import { useState } from "react"
import { ChevronDown, ChevronRight} from "lucide-react"

type Menu = {
    id: string,
    label: string,
    hasChildren?: boolean,
    children?: Menu[]
    active?: boolean
}

interface Props {
    sidebarItems: Menu[]
}

export default function Menu({sidebarItems}: Props) {
    const [expandedItems, setExpandedItems] = useState<string[]>(["데이터모델관리"])

    const toggleExpanded = (item: string) => {
        setExpandedItems((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]))
    }

    return (
        <nav className="p-2">
            {sidebarItems.map((item) => (
                <div key={item.id} className="mb-1">
                    <div
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded cursor-pointer hover:bg-gray-100 ${
                        item.id === "데이터모델관리" ? "bg-orange-50 text-orange-600" : "text-gray-700"
                    }`}
                    onClick={() => item.hasChildren && toggleExpanded(item.id)}
                    >
                        {item.hasChildren &&
                            (expandedItems.includes(item.id) ? (
                            <ChevronDown className="w-4 h-4" />
                            ) : (
                            <ChevronRight className="w-4 h-4" />
                            ))}
                        <span className="text-xs">📁</span>
                        <span>{item.label}</span>
                    </div>

                    {item.hasChildren && expandedItems.includes(item.id) && item.children && (
                        <div className="ml-6 mt-1">
                            {item.children.map((child) => (
                            <div
                                key={child.id}
                                className={`flex items-center gap-2 px-3 py-1 text-sm rounded cursor-pointer hover:bg-gray-100 ${child.active ? "bg-orange-100 text-orange-600 font-medium" : "text-gray-600"}`}
                            >
                                <span className="text-xs">🔸</span>
                                <span>{child.label}</span>
                            </div>
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </nav>
    )
}
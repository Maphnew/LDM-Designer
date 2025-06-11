import { useState } from "react"
import { ChevronDown, ChevronRight} from "lucide-react"

export default function Sider() {
    const [expandedItems, setExpandedItems] = useState<string[]>(["데이터브라우저"])

    const sidebarItems = [
        { id: "게시판", label: "게시판", hasChildren: false },
        { id: "데이터사전", label: "데이터사전", hasChildren: false },
        {
            id: "데이터브라우저",
            label: "데이터브라우저",
            hasChildren: true,
            children: [
                { id: "단어", label: "단어", active: true },
                { id: "도메인", label: "도메인" },
                { id: "용어", label: "용어" },
                { id: "유사어", label: "유사어" },
                { id: "업무용어", label: "업무용어" },
                { id: "이사용용어", label: "이사용용어" },
                { id: "산출코드관리", label: "산출코드관리" },
                { id: "비표준용어", label: "비표준용어" },
                { id: "어플리케이션구관리", label: "어플리케이션구관리" },
                { id: "테이블모델", label: "테이블모델" },
            ],
        },
        { id: "이관관리", label: "이관관리", hasChildren: false },
        { id: "통합코드관리", label: "통합코드관리", hasChildren: false },
        { id: "개발표준", label: "개발표준", hasChildren: false },
        { id: "출제", label: "출제", hasChildren: false },
        { id: "메타데이터운영", label: "메타데이터운영", hasChildren: false },
        { id: "공공DB메타표준관리", label: "공공DB메타표준관리", hasChildren: false },
    ]

    const toggleExpanded = (item: string) => {
        setExpandedItems((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]))
    }
    return (
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
            <nav className="p-2">
                {sidebarItems.map((item) => (
                <div key={item.id} className="mb-1">
                    <div
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded cursor-pointer hover:bg-gray-100 ${
                        item.id === "데이터브라우저" ? "bg-orange-50 text-orange-600" : "text-gray-700"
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
                            className={`flex items-center gap-2 px-3 py-1 text-sm rounded cursor-pointer hover:bg-gray-100 ${
                            child.active ? "bg-orange-100 text-orange-600 font-medium" : "text-gray-600"
                            }`}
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
        </aside>
    )
}
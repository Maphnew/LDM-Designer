import Menu from "./Menu"

export default function Sider() {
    
    const sidebarItems = [
        { id: "게시판", label: "게시판", hasChildren: false },
        { id: "데이터사전", label: "데이터사전", 
            hasChildren: true,
            children: [
                { id: "용어조회", label: "용어조회" },
                { id: "단어조회", label: "단어조회" },
                { id: "도메인조회", label: "도메인조회" },
                { id: "통합코드조회", label: "통합코드조회" },
            ],
        },
        {
            id: "데이터모델관리",
            label: "데이터모델관리",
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

    return (
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
            <Menu 
                sidebarItems={sidebarItems}
            />
        </aside>
    )
}
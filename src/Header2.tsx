import { User, Home, HelpCircle } from "lucide-react"

export default function Header() {
    const a = 'a'
    return (
        <header className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-orange-500 rounded-sm flex items-center justify-center text-xs font-bold">S</div>
            <span className="text-lg font-semibold">MetaStream</span>
            <span className="text-sm text-gray-300">4.3</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
            <span>Administrator/ADMIN (DA) 사용자가 로그인 되었습니다.</span>
            <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                <Home className="w-4 h-4" />
                <User className="w-4 h-4" />
            </div>
            </div>
        </header>
    )
}
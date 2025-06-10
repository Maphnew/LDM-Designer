"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronDown, ChevronRight, Plus, Edit, Trash2, User, Home, HelpCircle } from "lucide-react"

export default function MetaStreamInterface() {
  const [expandedItems, setExpandedItems] = useState<string[]>(["데이터브라우저"])

  const toggleExpanded = (item: string) => {
    setExpandedItems((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]))
  }

  useEffect(() => {
    console.log("onRender")
  }, [])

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

  const tableData = [
    {
      id: 1,
      standard: "표준사전v1.1",
      word: "0년",
      englishName: "YY0",
      englishAbbr: "YY0",
      classification: "기본단어",
      lastUpdate: "2013-03-27 14:49:25",
    },
    {
      id: 2,
      standard: "표준사전v1.1",
      word: "1000년",
      englishName: "YY1000",
      englishAbbr: "Year1000",
      classification: "기본단어",
      lastUpdate: "2025-04-15 11:19:11",
    },
    {
      id: 3,
      standard: "표준사전v1.1",
      word: "10년",
      englishName: "YY10",
      englishAbbr: "YY10",
      classification: "기본단어",
      lastUpdate: "2013-05-02 09:06:07",
    },
    {
      id: 4,
      standard: "표준사전v1.1",
      word: "10개",
      englishName: "TNG",
      englishAbbr: "TNG",
      classification: "기본단어",
      lastUpdate: "2024-06-28 04:19:09",
    },
    {
      id: 5,
      standard: "표준사전v1.1",
      word: "10월",
      englishName: "OCT",
      englishAbbr: "october",
      classification: "본단어",
      lastUpdate: "2013-03-28 13:49:24",
    },
    {
      id: 6,
      standard: "표준사전v1.1",
      word: "10주",
      englishName: "WK10",
      englishAbbr: "week10",
      classification: "기본단어",
      lastUpdate: "2013-05-31 17:46:34",
    },
    {
      id: 7,
      standard: "표준사전v1.1",
      word: "10회차",
      englishName: "TS10",
      englishAbbr: "10 times",
      classification: "기본단어",
      lastUpdate: "2013-02-12 15:54:10",
    },
    {
      id: 8,
      standard: "표준사전v1.1",
      word: "11월",
      englishName: "NOV",
      englishAbbr: "november",
      classification: "본단어",
      lastUpdate: "2013-03-28 13:49:58",
    },
    {
      id: 9,
      standard: "표준사전v1.1",
      word: "11회차",
      englishName: "TS11",
      englishAbbr: "11 times",
      classification: "기본단어",
      lastUpdate: "2013-02-12 15:54:11",
    },
    {
      id: 10,
      standard: "표준사전v1.1",
      word: "12월",
      englishName: "DEC",
      englishAbbr: "December",
      classification: "본단어",
      lastUpdate: "2013-03-18 11:19:20",
    },
    {
      id: 11,
      standard: "표준사전v1.1",
      word: "12회차",
      englishName: "TS12",
      englishAbbr: "12 times",
      classification: "기본단어",
      lastUpdate: "2013-02-12 15:55:40",
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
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

      <div className="flex">
        {/* Sidebar */}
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

        {/* Main Content */}
        <main className="flex-1 p-4">
          <div className="bg-white rounded-lg shadow-sm">
            {/* Tab Navigation */}
            <div className="border-b border-gray-200">
              <div className="flex">
                <button className="px-4 py-3 text-sm font-medium text-blue-600 border-b-2 border-blue-600 bg-blue-50">
                  단어
                </button>
              </div>
            </div>

            {/* Toolbar */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline">
                    <Plus className="w-4 h-4 mr-1" />
                    신규
                  </Button>
                  <Button size="sm" variant="outline">
                    <Edit className="w-4 h-4 mr-1" />
                    수정
                  </Button>
                  <Button size="sm" variant="outline">
                    <Trash2 className="w-4 h-4 mr-1" />
                    삭제
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" className="bg-orange-500 hover:bg-orange-600 text-white">
                    수정내역 표시
                  </Button>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                    검색
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">표준사전</label>
                  <Select defaultValue="전체">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="전체">전체</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">단어구분</label>
                  <Select defaultValue="전체">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="전체">전체</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">단어명</label>
                  <Select defaultValue="%%">
                    <SelectTrigger className="w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="%%">%%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Data Table */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-16 text-center">번호</TableHead>
                    <TableHead>표준사전</TableHead>
                    <TableHead>단어명</TableHead>
                    <TableHead>단어영문명</TableHead>
                    <TableHead>단어영문축약명</TableHead>
                    <TableHead>단어구분</TableHead>
                    <TableHead>최종등록일시</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tableData.map((row) => (
                    <TableRow key={row.id} className="hover:bg-gray-50">
                      <TableCell className="text-center">{row.id}</TableCell>
                      <TableCell className="text-blue-600">{row.standard}</TableCell>
                      <TableCell className="text-blue-600">{row.word}</TableCell>
                      <TableCell>{row.englishName}</TableCell>
                      <TableCell>{row.englishAbbr}</TableCell>
                      <TableCell>{row.classification}</TableCell>
                      <TableCell className="text-sm text-gray-600">{row.lastUpdate}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>페이지당 줄 수:</span>
                <Select defaultValue="50">
                  <SelectTrigger className="w-16">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">1-50 of 3,711 items</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((page) => (
                    <Button key={page} size="sm" variant={page === 1 ? "default" : "ghost"} className="w-8 h-8 p-0">
                      {page}
                    </Button>
                  ))}
                  <span className="mx-2">...</span>
                  <Button size="sm" variant="ghost" className="w-8 h-8 p-0">
                    →
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Detail Panel */}
          <div className="mt-4 bg-white rounded-lg shadow-sm">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-gray-100">
                <TabsTrigger value="basic">기본정보</TabsTrigger>
                <TabsTrigger value="related">연관용어</TabsTrigger>
                <TabsTrigger value="data">관계데이터목록</TabsTrigger>
                <TabsTrigger value="model">모델정보</TabsTrigger>
              </TabsList>
              <TabsContent value="basic" className="p-4">
                <div className="grid grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">단어명</span>
                          <span className="text-sm">10년</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">표준사전</span>
                          <span className="text-sm">표준사전v1.1</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">정의</span>
                          <span className="text-sm">10년</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">최초등록자</span>
                          <span className="text-sm">오성원/vaam11</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">단어영문명</span>
                          <span className="text-sm">YY10</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">단어영문축약명</span>
                          <span className="text-sm">YY10</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">단어구분</span>
                          <span className="text-sm">기본단어</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">최초등록일</span>
                          <span className="text-sm">2013-05-02 09:06:07</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">최종수정자</span>
                          <span className="text-sm">오성원/vaam11</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">최종수정일시</span>
                          <span className="text-sm">2013-05-02 09:06:07</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              <TabsContent value="related" className="p-4">
                <p className="text-gray-500">연관용어 정보가 표시됩니다.</p>
              </TabsContent>
              <TabsContent value="data" className="p-4">
                <p className="text-gray-500">관계데이터목록이 표시됩니다.</p>
              </TabsContent>
              <TabsContent value="model" className="p-4">
                <p className="text-gray-500">모델정보가 표시됩니다.</p>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}

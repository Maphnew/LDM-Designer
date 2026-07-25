// 표준사전 컨테이너: 단어 / 용어 / 도메인 탭
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useProjectStore } from '@/store/ProjectStore'
import WordDictionaryView from './WordDictionaryView'
import TermDictionaryView from './TermDictionaryView'
import DomainDictionaryView from './DomainDictionaryView'

export default function DictionaryView() {
  const { current } = useProjectStore()

  if (!current) {
    return (
      <div className="p-8 text-center text-gray-500">
        먼저 <span className="font-medium">프로젝트</span>를 선택하거나 생성하세요.
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <Tabs defaultValue="word" className="w-full">
        <TabsList className="m-3 grid w-72 grid-cols-3 bg-gray-100">
          <TabsTrigger value="word">단어</TabsTrigger>
          <TabsTrigger value="term">용어</TabsTrigger>
          <TabsTrigger value="domain">도메인</TabsTrigger>
        </TabsList>
        <TabsContent value="word">
          <WordDictionaryView />
        </TabsContent>
        <TabsContent value="term">
          <TermDictionaryView />
        </TabsContent>
        <TabsContent value="domain">
          <DomainDictionaryView />
        </TabsContent>
      </Tabs>
    </div>
  )
}

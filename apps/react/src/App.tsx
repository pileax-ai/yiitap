import { useRoute } from './router'
import Demo from './pages/Demo'
import CodeEditor from './pages/CodeEditor'

export default function App() {
  const pathname = useRoute()

  if (pathname.startsWith('/code/editor')) {
    return <CodeEditor />
  }
  return <Demo />
}

import { useCallback, useEffect, useRef, useState } from 'react'
import OpenAI from 'openai'
import { type CompletionOptions } from '@yiitap/react'
import { getProviderProp } from '../constants'

export const defaultAiOption: AiOption = {
  provider: 'deepseek',
  apiKey: '',
}

export default function useAi() {
  const [aiOption, setAiOption] = useState<AiOption>(() => ({
    ...defaultAiOption,
  }))
  const sdkRef = useRef<OpenAI | null>(null)

  useEffect(() => {
    sdkRef.current = null

    const { provider, apiKey, baseURL } = aiOption
    const baseUrl = baseURL || getProviderProp(provider, 'baseURL')
    if (!provider || !apiKey || !baseUrl) return

    sdkRef.current = new OpenAI({
      apiKey: apiKey,
      baseURL: baseUrl,
      dangerouslyAllowBrowser: true,
    })
  }, [aiOption])

  const onStreamingChatCompletion = useCallback(
    async ({ messages, onChunk }: CompletionOptions) => {
      if (!sdkRef.current) {
        throw new Error('AI SDK is not initialized, please check AI options.')
      }

      try {
        const stream = await sdkRef.current.chat.completions.create({
          model: 'deepseek-chat',
          messages: messages as any,
          temperature: 0.7,
          stream: true,
        })

        let fullResponse = ''
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content || ''
          fullResponse += content
          onChunk(content)
        }
        return fullResponse
      } catch (error: any) {
        console.error('API Error:', error)
        throw new Error(error.message || 'API request failed')
      }
    },
    []
  )

  return {
    aiOption,
    setAiOption,
    onStreamingChatCompletion,
  }
}

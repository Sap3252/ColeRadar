import type { ChatRequest, ChatResponse } from '@coleradar/shared'
import { api } from './api'

export const chatApi = api.injectEndpoints({
  endpoints: (build) => ({
    sendChat: build.mutation<ChatResponse, ChatRequest>({
      query: (body) => ({ url: '/chat', method: 'POST', body }),
    }),
  }),
})

export const { useSendChatMutation } = chatApi

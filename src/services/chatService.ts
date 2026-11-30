import type { ChatService } from '../types/chat'
import { chatServiceMock } from './chatService.mock'
import { chatServiceReal } from './chatService.real'

const useMock = import.meta.env.VITE_USE_MOCK === 'true'

export const chatService: ChatService = useMock ? chatServiceMock : chatServiceReal
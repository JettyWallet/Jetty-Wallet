import type { TransferService } from '../types/transfers'
import { transferServiceMock } from './transferService.mock'
import { transferServiceReal } from './transferService.real'

const useMock = import.meta.env.VITE_USE_MOCK === 'true'

export const transferService: TransferService = useMock
    ? transferServiceMock
    : transferServiceReal
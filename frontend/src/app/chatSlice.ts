import type { ChatResponse, ChatTranscriptMessage, Coordinates } from '@coleradar/shared'
import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'

// Estado del asistente (RF-14). Vive en Redux para que la conversación siga abierta al cambiar de
// pantalla. transcript es el historial que devuelve el backend y signature, su firma: los dos se
// guardan y se reenvían sin tocarlos.

/** Lo que devuelve cada respuesta del backend para mandar en el pedido siguiente. */
type SignedTranscript = Pick<ChatResponse, 'transcript' | 'signature'>

export interface ChatEntry {
  id: string
  role: 'user' | 'assistant'
  text: string
  /** Un error que se muestra en la conversación (por ejemplo, si el asistente no respondió). */
  isError?: boolean
}

interface ChatState {
  isOpen: boolean
  /** Usuario dueño de la conversación: al cambiar de cuenta se empieza de cero. */
  ownerId: string | null
  entries: ChatEntry[]
  transcript: ChatTranscriptMessage[]
  /** Sin historial todavía, no hay firma. */
  signature: string | null
  isThinking: boolean
  /** Qué está haciendo el asistente mientras se espera la respuesta, por ejemplo "Armando el viaje…". */
  activity: string | null
  /** Solo si el usuario la compartió: se manda con cada pregunta. */
  location: Coordinates | null
}

const initialState: ChatState = {
  isOpen: false,
  ownerId: null,
  entries: [],
  transcript: [],
  signature: null,
  isThinking: false,
  activity: null,
  location: null,
}

const newEntry = (role: ChatEntry['role'], text: string, isError = false): ChatEntry => ({
  id: nanoid(),
  role,
  text,
  ...(isError && { isError }),
})

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    chatToggled(state) {
      state.isOpen = !state.isOpen
    },
    chatOpened(state) {
      state.isOpen = true
    },
    chatClosed(state) {
      state.isOpen = false
    },
    /** Cerrar sesión o entrar con otra cuenta borra la conversación, que es de quien la empezó. */
    ownerChanged(state, { payload: ownerId }: PayloadAction<string | null>) {
      if (state.ownerId === ownerId) return
      return { ...initialState, isOpen: state.isOpen, ownerId }
    },
    conversationReset(state) {
      return { ...initialState, isOpen: state.isOpen, ownerId: state.ownerId, location: state.location }
    },
    questionAsked(state, { payload: text }: PayloadAction<string>) {
      state.entries.push(newEntry('user', text))
      state.isThinking = true
      state.activity = null
    },
    toolsRequested(state, { payload }: PayloadAction<SignedTranscript & { activity: string }>) {
      state.transcript = payload.transcript
      state.signature = payload.signature
      state.activity = payload.activity
    },
    answered(state, { payload }: PayloadAction<SignedTranscript & { text: string }>) {
      state.transcript = payload.transcript
      state.signature = payload.signature
      state.entries.push(newEntry('assistant', payload.text))
      state.isThinking = false
      state.activity = null
    },
    failed(state, { payload: message }: PayloadAction<string>) {
      state.entries.push(newEntry('assistant', message, true))
      state.isThinking = false
      state.activity = null
    },
    locationShared(state, { payload: location }: PayloadAction<Coordinates | null>) {
      state.location = location
    },
  },
})

export const {
  chatToggled,
  chatOpened,
  chatClosed,
  ownerChanged,
  conversationReset,
  questionAsked,
  toolsRequested,
  answered,
  failed,
  locationShared,
} = chatSlice.actions

export const chatReducer = chatSlice.reducer

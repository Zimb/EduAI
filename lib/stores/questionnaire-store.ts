import { create } from 'zustand'

export interface QuestionnaireState {
  childId: string | null
  subject: string
  difficulties: string
  step: number
  setChildId: (childId: string) => void
  setSubject: (subject: string) => void
  setDifficulties: (difficulties: string) => void
  setStep: (step: number) => void
  nextStep: () => void
  previousStep: () => void
  reset: () => void
}

export const useQuestionnaireStore = create<QuestionnaireState>((set) => ({
  childId: null,
  subject: '',
  difficulties: '',
  step: 1,
  setChildId: (childId) => set({ childId }),
  setSubject: (subject) => set({ subject }),
  setDifficulties: (difficulties) => set({ difficulties }),
  setStep: (step) => set({ step }),
  nextStep: () => set((state) => ({ step: state.step + 1 })),
  previousStep: () => set((state) => ({ step: Math.max(1, state.step - 1) })),
  reset: () => set({ childId: null, subject: '', difficulties: '', step: 1 }),
}))

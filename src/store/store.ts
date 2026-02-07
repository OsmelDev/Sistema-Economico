import { create } from 'zustand'
interface Plato{id: number,
    nombre: string
    costo: number}

interface Store {
    platos:Plato[] | []
    setPlatos: (platos: Plato[]) => void
  }

export const useStore = create<Store>((set) => ({
  platos: [],
  setPlatos:(platos:Plato[])=> set({ platos: platos })
}))
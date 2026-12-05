import { createApp } from 'vue'
import './preview.css'
import ZaehlerstandWidget from './components/ZaehlerstandWidget.vue'

document.querySelectorAll<HTMLElement>('[data-zaehlerstand-widget]').forEach((element) => {
  const energyType = element.dataset.energyType
  if (energyType !== 'gas' && energyType !== 'strom') return

  createApp(ZaehlerstandWidget, {
    energyType,
    showHistory: element.dataset.showHistory === 'true',
    successMessage: element.dataset.successMessage || undefined,
  }).mount(element)
})

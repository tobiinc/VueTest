import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ZaehlerstandWidget from './ZaehlerstandWidget.vue'

const meters = [
  { id: 1, meterNumber: '1ESY1160123456', energyType: 'gas', unit: 'm³', label: 'Wohnung', address: '' },
  { id: 3, meterNumber: '1ESY1160987654', energyType: 'gas', unit: 'm³', label: 'Gartenhaus', address: '' },
]
const readings = [
  { id: 1, meterId: 1, value: 10234.5, readAt: '2025-12-31', source: 'customer' },
  { id: 2, meterId: 1, value: 11820.1, readAt: '2026-06-30', source: 'customer' },
]

afterEach(() => vi.unstubAllGlobals())

describe('ZaehlerstandWidget', () => {
  it('sortiert Stände und sendet Dezimalkomma als Zahl', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => meters })
      .mockResolvedValueOnce({ ok: true, json: async () => readings })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 4, meterId: 1, value: 11900.5, readAt: '2026-12-04', source: 'customer' }) })
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(ZaehlerstandWidget, { props: { energyType: 'gas', showHistory: true } })
    await flushPromises()
    expect(wrapper.text()).toContain('11.820,1 m³')
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
    await wrapper.find('input').setValue('11900,5')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(JSON.parse(fetchMock.mock.calls[2][1].body)).toEqual({ value: 11900.5 })
    expect(wrapper.text()).toContain('Danke!')
    expect(wrapper.text()).toContain('11.900,5 m³')
  })

  it('zeigt API-Fehler beim Zählerwechsel und keinen Verlauf bei deaktivierter Option', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: true, json: async () => meters })
      .mockResolvedValueOnce({ ok: true, json: async () => readings })
      .mockResolvedValueOnce({ ok: false, status: 503 }))
    const wrapper = mount(ZaehlerstandWidget, { props: { energyType: 'gas', showHistory: false } })
    await flushPromises()
    expect(wrapper.find('table').exists()).toBe(false)
    await wrapper.find('select').setValue('3')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('zurzeit nicht erreichbar')
    expect(wrapper.find('input').exists()).toBe(false)
  })

  it('verhindert das Senden kleinerer Stände', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => meters })
      .mockResolvedValueOnce({ ok: true, json: async () => readings })
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(ZaehlerstandWidget, { props: { energyType: 'gas', showHistory: true } })
    await flushPromises()
    await wrapper.find('input').setValue('11000')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.find('[role="alert"]').text()).toContain('nicht kleiner')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})

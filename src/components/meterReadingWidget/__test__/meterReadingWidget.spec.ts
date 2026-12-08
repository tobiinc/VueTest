import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import meterReadingWidget from '../meterReadingWidget.vue'

const meters = [
  { id: 1, meterNumber: '1ESY1160123456', energyType: 'gas', unit: 'm³', label: 'Wohnung', address: '' },
  { id: 3, meterNumber: '1ESY1160987654', energyType: 'gas', unit: 'm³', label: 'Gartenhaus', address: '' },
]
const readings = [
  { id: 1, meterId: 1, value: 10234.5, readAt: '2025-12-31', source: 'customer' },
  { id: 2, meterId: 1, value: 11820.1, readAt: '2026-06-30', source: 'customer' },
]

afterEach(() => vi.unstubAllGlobals())

describe('meterReadingWidget', () => {
  it('sortiert Stände und sendet Dezimalkomma als Zahl', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => meters })
      .mockResolvedValueOnce({ ok: true, json: async () => readings })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 4, meterId: 1, value: 11900.5, readAt: '2026-12-04', source: 'customer' }) })
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(meterReadingWidget, { props: { energyType: 'gas', showHistory: true } })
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
    const wrapper = mount(meterReadingWidget, { props: { energyType: 'gas', showHistory: false } })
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
    const wrapper = mount(meterReadingWidget, { props: { energyType: 'gas', showHistory: true } })
    await flushPromises()
    await wrapper.find('input').setValue('11000')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.find('[role="alert"]').text()).toContain('nicht kleiner')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('zeigt übersetzte Quellen im Verlauf', async () => {
    const estimatedReadings = [
      ...readings,
      { id: 3, meterId: 1, value: 9000, readAt: '2024-12-31', source: 'estimated' },
    ]
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => meters })
      .mockResolvedValueOnce({ ok: true, json: async () => estimatedReadings }))
    const wrapper = mount(meterReadingWidget, { props: { energyType: 'gas', showHistory: true } })
    await flushPromises()

    expect(wrapper.text()).toContain('Vom Kunden gemeldet')
    expect(wrapper.text()).toContain('Geschätzt')
  })

  it('zeigt den Fehler beim Laden der Zähler und erlaubt einen erneuten Versuch', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: true, json: async () => meters })
      .mockResolvedValueOnce({ ok: true, json: async () => readings })
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(meterReadingWidget, { props: { energyType: 'gas', showHistory: true } })
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('Zähler konnten nicht geladen werden')
    await wrapper.find('[role="alert"] button').trigger('click')
    await flushPromises()

    expect(wrapper.find('select').exists()).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('zeigt leere Zählerlisten ohne Formular', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: true, json: async () => [] }))
    const wrapper = mount(meterReadingWidget, { props: { energyType: 'gas', showHistory: false } })
    await flushPromises()

    expect(wrapper.text()).toContain('Keine passenden Zähler vorhanden')
    expect(wrapper.find('form').exists()).toBe(false)
  })

  it('zeigt einen Fehler, wenn das Speichern fehlschlägt', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => meters })
      .mockResolvedValueOnce({ ok: true, json: async () => readings })
      .mockResolvedValueOnce({ ok: false, status: 500 })
    vi.stubGlobal('fetch', fetchMock)
    const wrapper = mount(meterReadingWidget, { props: { energyType: 'gas', showHistory: true } })
    await flushPromises()
    await wrapper.find('input').setValue('12000')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('fehlgeschlagen')
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
  })
})

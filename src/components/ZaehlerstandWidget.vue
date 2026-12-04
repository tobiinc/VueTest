<template>
  <div class="widget">
    <p v-if="meterError" role="alert">{{ meterError }} <button type="button" @click="loadMeters">Erneut versuchen</button></p>
    <p v-else-if="loadingMeters" role="status">Zähler werden geladen …</p>
    <p v-else-if="!meters.length" role="status">Keine passenden Zähler vorhanden.</p>

    <form v-if="meters.length" @submit.prevent="send">
      <label :for="`${instanceId}-meter`">Zähler auswählen</label>
      <select :id="`${instanceId}-meter`" v-model.number="selectedMeterId" :disabled="sending">
        <option v-for="meter in meters" :key="meter.id" :value="meter.id">
          {{ meter.label }} – {{ formatMeterNumber(meter.meterNumber) }}
        </option>
      </select>

      <p v-if="loadingReadings" role="status">Zählerstände werden geladen …</p>
      <p v-else-if="readingError" role="alert">
        {{ readingError }} <button type="button" @click="loadReadings">Erneut versuchen</button>
      </p>
      <template v-else>
        <p v-if="latestReading">
          Letzter Stand: <strong>{{ formatValue(latestReading.value) }} {{ selectedMeter?.unit }}</strong>
          vom {{ formatDate(latestReading.readAt) }}
        </p>
        <p v-else>Für diesen Zähler liegt noch kein Stand vor.</p>

        <label :for="`${instanceId}-value`">Neuer Zählerstand ({{ selectedMeter?.unit }})</label>
        <input :id="`${instanceId}-value`" v-model="newValue" inputmode="decimal" autocomplete="off" :aria-invalid="Boolean(inputError)" :aria-describedby="inputError ? `${instanceId}-error` : undefined" :disabled="sending">
        <p v-if="inputError" :id="`${instanceId}-error`" role="alert">{{ inputError }}</p>
        <button type="submit" :disabled="sending">{{ sending ? 'Wird gesendet …' : 'Senden' }}</button>
        <p v-if="success" role="status">{{ successMessage || 'Danke! Wir haben deinen Zählerstand erhalten.' }}</p>
      </template>
    </form>

    <table v-if="showHistory && !loadingReadings && !readingError && readings.length">
      <caption>Bisherige Zählerstände</caption>
      <thead><tr><th scope="col">Datum</th><th scope="col">Stand</th><th scope="col">Quelle</th></tr></thead>
      <tbody>
        <tr v-for="reading in readings" :key="reading.id">
          <td>{{ formatDate(reading.readAt) }}</td>
          <td>{{ formatValue(reading.value) }} {{ selectedMeter?.unit }}</td>
          <td>{{ reading.source }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { Meter, Reading } from '../types'
import { formatMeterNumber } from '../utils/format'
import { validateReading } from '../utils/validateReading'

const props = defineProps<{
  energyType: 'gas' | 'strom'
  showHistory: boolean
  successMessage?: string
}>()

const instanceId = `zaehlerstand-${Math.random().toString(36).slice(2)}`
const meters = ref<Meter[]>([])
const selectedMeterId = ref<number | null>(null)
const readings = ref<Reading[]>([])
const newValue = ref('')
const meterError = ref('')
const readingError = ref('')
const inputError = ref('')
const loadingMeters = ref(false)
const loadingReadings = ref(false)
const sending = ref(false)
const success = ref(false)
let readingRequest = 0

const selectedMeter = computed(() => meters.value.find((meter) => meter.id === selectedMeterId.value))
const latestReading = computed(() => readings.value[0])
const formatValue = (value: number) => new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 }).format(value)
const formatDate = (date: string) => new Intl.DateTimeFormat('de-DE').format(new Date(`${date}T12:00:00`))

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options)
  if (!response.ok) {
    throw new Error(response.status === 503 ? 'Der Dienst ist zurzeit nicht erreichbar.' : 'Die Anfrage ist fehlgeschlagen.')
  }
  return response.json() as Promise<T>
}

async function loadMeters() {
  loadingMeters.value = true
  meterError.value = ''
  selectedMeterId.value = null
  readings.value = []
  try {
    meters.value = await request<Meter[]>(`/api/meters?energyType=${props.energyType}`)
    selectedMeterId.value = meters.value[0]?.id ?? null
  } catch {
    meters.value = []
    meterError.value = 'Zähler konnten nicht geladen werden.'
  } finally {
    loadingMeters.value = false
  }
}

async function loadReadings() {
  const id = selectedMeterId.value
  const currentRequest = ++readingRequest
  readings.value = []
  readingError.value = ''
  inputError.value = ''
  newValue.value = ''
  success.value = false
  if (id === null) return
  loadingReadings.value = true
  try {
    const result = await request<Reading[]>(`/api/meters/${id}/readings`)
    if (currentRequest === readingRequest) {
      readings.value = result.sort((a, b) => b.readAt.localeCompare(a.readAt) || b.id - a.id)
    }
  } catch (error) {
    if (currentRequest === readingRequest) {
      readingError.value = error instanceof Error ? error.message : 'Zählerstände konnten nicht geladen werden.'
    }
  } finally {
    if (currentRequest === readingRequest) loadingReadings.value = false
  }
}

async function send() {
  const id = selectedMeterId.value
  if (id === null || sending.value || loadingReadings.value || readingError.value) return
  inputError.value = ''
  success.value = false
  const value = validateReading(newValue.value, latestReading.value?.value)
  if (typeof value === 'string') {
    inputError.value = value
    return
  }
  sending.value = true
  try {
    const reading = await request<Reading>(`/api/meters/${id}/readings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value }),
    })
    if (id === selectedMeterId.value) {
      readings.value = [reading, ...readings.value].sort((a, b) => b.readAt.localeCompare(a.readAt) || b.id - a.id)
      newValue.value = ''
      success.value = true
    }
  } catch (error) {
    inputError.value = error instanceof Error ? error.message : 'Der Zählerstand konnte nicht gespeichert werden.'
  } finally {
    sending.value = false
  }
}

watch(selectedMeterId, loadReadings)
onMounted(loadMeters)
</script>

<style scoped>
.widget { max-width: 600px; }
label { display: block; margin: 1rem 0 0.35rem; font-weight: 600; }
select, input { box-sizing: border-box; width: 100%; max-width: 400px; padding: 0.6rem; font: inherit; }
button { margin: 0.75rem 0; padding: 0.6rem 1rem; background: #004b87; color: white; border: 0; cursor: pointer; font: inherit; }
button:disabled { opacity: 0.6; cursor: wait; }
table { width: 100%; margin-top: 1.5rem; border-collapse: collapse; text-align: left; }
th, td { padding: 0.5rem; border-bottom: 1px solid #ccc; }
[role="alert"] { color: #a02424; }
</style>

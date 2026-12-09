<template src="./meterReadingWidget.html"></template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import type { Meter, Reading, EnergyType, ReadingSource } from "../../types";
import { getMeters, getReadings, sendReading } from "../../services";
import {
  formatMeterNumber,
  formatReadingDate,
  formatReadingValue,
  validateReading,
} from "../../utils";

const props = defineProps<{
  energyType: EnergyType;
  showHistory: boolean;
  successMessage?: string;
}>();

const instanceId: string = `meter-reading-${Math.random().toString(36).slice(2)}`;
const meters = ref<Meter[]>([]);
const selectedMeterId = ref<number | null>(null);
const readings = ref<Reading[]>([]);
const newValue = ref<string>("");
const meterError = ref<string>("");
const readingError = ref<string>("");
const inputError = ref<string>("");
const loadingMeters = ref<boolean>(false);
const loadingReadings = ref<boolean>(false);
const sending = ref<boolean>(false);
const success = ref<boolean>(false);
const readingRequest = ref<number>(0);

const selectedMeter = computed(() =>
  meters.value.find((meter) => meter.id === selectedMeterId.value),
);
const latestReading = computed(() => readings.value[0]);
const formatSource = (source: ReadingSource) =>
  ({
    customer: "Vom Kunden gemeldet",
    estimated: "Geschätzt",
    technician: "Vom Techniker gemeldet",
  })[source] ?? source;
const sortReadings = (items: Reading[]): Reading[] =>
  [...items].sort((a, b) => b.readAt.localeCompare(a.readAt) || b.id - a.id);

const loadMeters = async () => {
  loadingMeters.value = true;
  meterError.value = "";
  selectedMeterId.value = null;
  readings.value = [];
  try {
    meters.value = await getMeters(props.energyType);
    selectedMeterId.value = meters.value[0]?.id ?? null;
  } catch {
    meters.value = [];
    meterError.value = "Zähler konnten nicht geladen werden.";
  } finally {
    loadingMeters.value = false;
  }
};

const loadReadings = async () => {
  const id = selectedMeterId.value;
  const currentRequest = ++readingRequest.value;
  readings.value = [];
  readingError.value = "";
  inputError.value = "";
  newValue.value = "";
  success.value = false;
  if (id === null) return;
  loadingReadings.value = true;
  try {
    const result = await getReadings(id);
    if (currentRequest === readingRequest.value) {
      readings.value = sortReadings(result);
    }
  } catch (error) {
    if (currentRequest === readingRequest.value) {
      readingError.value =
        error instanceof Error
          ? error.message
          : "Zählerstände konnten nicht geladen werden.";
    }
  } finally {
    if (currentRequest === readingRequest.value) loadingReadings.value = false;
  }
};

const send = async () => {
  const id = selectedMeterId.value;
  if (
    id === null ||
    sending.value ||
    loadingReadings.value ||
    readingError.value
  )
    return;
  inputError.value = "";
  success.value = false;
  const validation = validateReading({
    input: newValue.value,
    lastValue: latestReading.value?.value,
  });
  if (!validation.valid || validation.value === undefined) {
    inputError.value =
      validation.error ?? "Bitte einen gültigen Zählerstand eingeben.";
    return;
  }
  sending.value = true;
  try {
    const reading = await sendReading(id, validation.value);
    if (id === selectedMeterId.value) {
      readings.value = sortReadings([reading, ...readings.value]);
      newValue.value = "";
      success.value = true;
    }
  } catch (error) {
    inputError.value =
      error instanceof Error
        ? error.message
        : "Der Zählerstand konnte nicht gespeichert werden.";
  } finally {
    sending.value = false;
  }
};

watch(selectedMeterId, loadReadings);
onMounted(loadMeters);
</script>

<style src="./meterReadingWidget.css" />

<template src="./meterReadingWidget.html"></template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import type { Meter, Reading, EnergyType } from "../../types";
import { createReading, getMeters, getReadings } from "../../services";
import { formatMeterNumber, validateReading } from "../../utils";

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
const formatValue = (value: number) =>
  new Intl.NumberFormat("de-DE", { maximumFractionDigits: 3 }).format(value);
const formatDate = (date: string) =>
  new Intl.DateTimeFormat("de-DE").format(new Date(`${date}T12:00:00`));
const formatSource = (source: string) =>
  ({
    customer: "Vom Kunden gemeldet",
    estimated: "Geschätzt",
    technician: "Vom Techniker gemeldet",
  })[source] ?? source;

async function loadMeters() {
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
}

async function loadReadings() {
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
      readings.value = result.sort(
        (a, b) => b.readAt.localeCompare(a.readAt) || b.id - a.id,
      );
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
}

async function send() {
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
    inputError.value = validation.error ?? "Bitte einen gültigen Zählerstand eingeben.";
    return;
  }
  sending.value = true;
  try {
    const reading = await createReading(id, validation.value);
    if (id === selectedMeterId.value) {
      readings.value = [reading, ...readings.value].sort(
        (a, b) => b.readAt.localeCompare(a.readAt) || b.id - a.id,
      );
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
}

watch(selectedMeterId, loadReadings);
onMounted(loadMeters);
</script>

<style src="./meterReadingWidget.css" />

import { createApp } from "vue";
import "./reset.css";
import "./colorTokens.css";
import "./preview.css";
import meterReadingWidget from "./components/meterReadingWidget/meterReadingWidget.vue";

export function mountMeterReadingWidgets(root: ParentNode = document): void {
  root
    .querySelectorAll<HTMLElement>("[data-meter-reading-widget]")
    .forEach((element) => {
      const energyType = element.dataset.energyType;
      if (energyType !== "gas" && energyType !== "strom") return;

      createApp(meterReadingWidget, {
        energyType,
        showHistory: element.dataset.showHistory === "true",
        successMessage: element.dataset.successMessage || undefined,
      }).mount(element);
    });
}

mountMeterReadingWidgets();

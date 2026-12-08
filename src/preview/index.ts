import { createApp } from "vue";
import "./reset.css";
import "./colorTokens.css";
import "./preview.css";
import { MeterReadingWidget } from "../components";

export const mountMeterReadingWidgets = (root: ParentNode = document): void => {
  root
    .querySelectorAll<HTMLElement>("[data-meter-reading-widget]")
    .forEach((element) => {
      const energyType = element.dataset.energyType;
      if (energyType !== "gas" && energyType !== "strom") return;

      createApp(MeterReadingWidget, {
        energyType,
        showHistory: element.dataset.showHistory === "true",
        successMessage: element.dataset.successMessage || undefined,
      }).mount(element);
    });
}

mountMeterReadingWidgets();

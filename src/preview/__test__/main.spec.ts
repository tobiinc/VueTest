import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const mount = vi.fn();
  const createApp = vi.fn(() => ({ mount }));
  return { createApp, mount };
});

vi.mock("vue", async (importOriginal) => ({
  ...(await importOriginal<typeof import("vue")>()),
  createApp: mocks.createApp,
}));

import { mountMeterReadingWidgets } from "../index";

afterEach(() => {
  document.body.innerHTML = "";
});

beforeEach(() => {
  mocks.createApp.mockClear();
  mocks.mount.mockClear();
});

describe("mountMeterReadingWidgets", () => {
  it("mounts each valid widget configuration independently", () => {
    const root = document.createElement("main");
    root.innerHTML = `
      <div
        data-meter-reading-widget
        data-energy-type="gas"
        data-show-history="true"
        data-success-message="Gas gespeichert"
      ></div>
      <div
        data-meter-reading-widget
        data-energy-type="strom"
        data-show-history="false"
      ></div>
      <div data-meter-reading-widget data-energy-type="wasser"></div>
    `;

    mountMeterReadingWidgets(root);

    expect(mocks.createApp).toHaveBeenCalledTimes(2);
    expect(mocks.createApp).toHaveBeenNthCalledWith(
      1,
      expect.anything(),
      {
        energyType: "gas",
        showHistory: true,
        successMessage: "Gas gespeichert",
      },
    );
    expect(mocks.createApp).toHaveBeenNthCalledWith(
      2,
      expect.anything(),
      {
        energyType: "strom",
        showHistory: false,
        successMessage: undefined,
      },
    );
    expect(mocks.mount).toHaveBeenCalledTimes(2);
    expect(mocks.mount).toHaveBeenNthCalledWith(1, root.children[0]);
    expect(mocks.mount).toHaveBeenNthCalledWith(2, root.children[1]);
  });

  it("ignores elements without a valid energy type", () => {
    const root = document.createElement("main");
    root.innerHTML = '<div data-meter-reading-widget data-energy-type="wasser"></div>';

    mountMeterReadingWidgets(root);

    expect(mocks.createApp).not.toHaveBeenCalled();
    expect(mocks.mount).not.toHaveBeenCalled();
  });
});

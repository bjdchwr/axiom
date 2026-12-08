// SPDX-License-Identifier: GPL-3.0-or-later
import { test, describe } from "@e2e-dev/web";
import { expect } from "e2e";
import { openCalculator } from "./helpers";

// Document Settings reach the engine: Display Digits is the number format the
// answer is written to, not a display-only preference.
describe("settings", () => {
  test("shows 1/3 to twelve digits after Display Digits is Float12", async ({ app, screen }) => {
    await openCalculator(app, screen);
    const calculator = screen.getByRole("application", "CAS calculator");
    await calculator.press("Control+k");
    await screen.getByRole("menuitem", /^7 Settings & Status/).tap();
    await screen.getByRole("menuitem", /^2 Document Settings/).tap();
    const settings = screen.getByRole("dialog", "Document Settings");
    await settings.getByRole("button", "Float 6").tap();
    await screen.getByRole("listbox", "Display Digits").getByRole("option", "Float 12").tap();
    await settings.getByRole("button", "OK").tap();

    await calculator.press("1");
    await calculator.press("/");
    await calculator.press("3");
    await calculator.press("Control+Enter");

    await expect(screen.getByRole("status")).toHaveText("1/3. Result: 0.333333333333");
  });

  test("shows 1/3 to two places after Display Digits is Fix 2", async ({ app, screen }) => {
    await openCalculator(app, screen);
    const calculator = screen.getByRole("application", "CAS calculator");
    await calculator.press("Control+k");
    await screen.getByRole("menuitem", /^7 Settings & Status/).tap();
    await screen.getByRole("menuitem", /^2 Document Settings/).tap();
    const settings = screen.getByRole("dialog", "Document Settings");
    await settings.getByRole("button", "Float 6").tap();
    await screen.getByRole("listbox", "Display Digits").getByRole("option", "Fix 2").tap();
    await settings.getByRole("button", "OK").tap();

    await calculator.press("1");
    await calculator.press("/");
    await calculator.press("3");
    await calculator.press("Control+Enter");

    await expect(screen.getByRole("status")).toHaveText("1/3. Result: 0.33");
  });

  test("works sin(100) out as 1 after Angle is Gradian", async ({ app, screen }) => {
    await openCalculator(app, screen);
    const calculator = screen.getByRole("application", "CAS calculator");
    await calculator.press("Control+k");
    await screen.getByRole("menuitem", /^7 Settings & Status/).tap();
    await screen.getByRole("menuitem", /^2 Document Settings/).tap();
    const settings = screen.getByRole("dialog", "Document Settings");
    await settings.getByRole("button", "Radian").tap();
    await screen.getByRole("listbox", "Angle").getByRole("option", "Gradian").tap();
    await settings.getByRole("button", "OK").tap();

    for (const k of ["s", "i", "n", "(", "1", "0", "0", ")"]) await calculator.press(k);
    await calculator.press("Enter");

    await expect(screen.getByRole("status")).toHaveText("sin(100). Result: 1");
  });

  test("shows 1_m in feet after Unit System is Eng/US", async ({ app, screen }) => {
    await openCalculator(app, screen);
    const calculator = screen.getByRole("application", "CAS calculator");
    await calculator.press("Control+k");
    await screen.getByRole("menuitem", /^7 Settings & Status/).tap();
    await screen.getByRole("menuitem", /^2 Document Settings/).tap();
    const settings = screen.getByRole("dialog", "Document Settings");
    await settings.getByRole("button", "SI").tap();
    await screen.getByRole("listbox", "Unit System").getByRole("option", "Eng/US").tap();
    await settings.getByRole("button", "OK").tap();

    for (const k of ["1", "_", "m", "Enter"]) await calculator.press(k);

    await expect(screen.getByRole("status")).toHaveText("1_m. Result: 3.28084*_ft");
  });

  // The first visit on a phone asks which keypad (screen/keypad-choice.tsx); ?welcome asks on any device.
  test("keeps Classic and QWERTY after they're picked in the keypad chooser", async ({ app, screen }) => {
    await app.open("/?welcome");
    const chooser = screen.getByRole("dialog", "Choose your keypad");
    await chooser.getByRole("button", /^Classic/).tap();
    await chooser.getByRole("button", /^QWERTY/).tap();
    await screen.getByRole("button", "Settings").tap();
    const settings = screen.getByRole("dialog", "Settings");

    await expect(chooser).toBeHidden();
    await expect(settings.getByRole("radio", "Classic")).toBeChecked();
    await expect(settings.getByRole("radio", "QWERTY")).toBeChecked();
  });
});

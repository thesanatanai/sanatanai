import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { resetStores } from "../helpers/stores";

// Testing Library only auto-cleans when test globals are enabled; they are not.
// The stores are shared by every test in a file, so they are reset as well.
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  resetStores();
});

// jsdom does not implement modal dialogs: opening and closing is all the tests need.
if (typeof HTMLDialogElement !== "undefined" && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
}
